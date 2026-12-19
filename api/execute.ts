import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  enforcePostOriginAndRateLimit,
  getCachedJudgeResult,
  recordVerifiedSubmissionToSupabase,
  setCachedJudgeResult,
} from './_guard.mjs';
import { buildJudgeProgram, parseArgsArray, parseJudgeStdout } from './_judge.mjs';

type JudgeLanguage = 'javascript' | 'python' | 'cpp' | 'java';

interface CatalogProblem {
  patternId: string;
  fnName: string;
  xpReward: number;
  paramTypes: string[];
  returnType: string;
  compareMode: 'exact' | 'unordered-nested' | 'unordered-groups';
  testCases: Array<{ id: number; args: unknown[]; expected: unknown; hidden: boolean }>;
}

interface CaseResult {
  id: number;
  status: 'idle' | 'pass' | 'fail';
  actualDisplay: string;
  logs: string[];
  runtimeMs: number;
  error?: string;
}

const CATALOG = JSON.parse(
  readFileSync(new URL('./judge-catalog.json', import.meta.url), 'utf8'),
) as Record<string, CatalogProblem>;

interface ExecuteRequestBody {
  problemId?: string;
  language?: JudgeLanguage;
  code?: string;
  includeHidden?: boolean;
  customRawArgs?: string;
}

const JUDGE0_LANG_IDS: Record<JudgeLanguage, number> = {
  javascript: 97, // JavaScript (Node.js 20.17.0)
  python: 71,     // Python 3.8+
  cpp: 54,        // C++ (GCC 9.2.0)
  java: 62,       // Java (OpenJDK 13.0.1)
};

const PISTON_RUNTIMES: Record<
  JudgeLanguage,
  { language: string; version: string; fileName: string }
> = {
  javascript: { language: 'javascript', version: '18.15.0', fileName: 'main.js' },
  python: { language: 'python', version: '3.10.0', fileName: 'main.py' },
  cpp: { language: 'c++', version: '10.2.0', fileName: 'main.cpp' },
  java: { language: 'java', version: '15.0.2', fileName: 'Main.java' },
};

const RUNNER_BUSY_MESSAGE = 'Runner busy, try again in a minute';
const JUDGE_CACHE_TTL_SEC = 600;

interface RawExecOutcome {
  ok: boolean;
  provider: string;
  stdout: string;
  stderr: string;
  compileOutput: string;
  timedOut?: boolean;
  runtimeMs: number;
  statusDescription?: string;
}

function decodeBase64Utf8(value?: string | null): string {
  if (!value) return '';
  return Buffer.from(value, 'base64').toString('utf8');
}

async function runViaJudge0(
  sourceCode: string,
  language: JudgeLanguage,
): Promise<RawExecOutcome> {
  const rapidKey = process.env.JUDGE0_API_KEY?.trim();
  const baseUrl =
    process.env.JUDGE0_API_URL?.trim() ||
    (rapidKey ? 'https://judge0-ce.p.rapidapi.com' : 'https://ce.judge0.com');

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (rapidKey) {
    headers['X-RapidAPI-Key'] = rapidKey;
    headers['X-RapidAPI-Host'] = new URL(baseUrl).host;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14_000);
  try {
    const start = Date.now();
    // base64_encoded=true avoids Judge0 HTTP 400 when compiler errors contain non-UTF8 / ANSI bytes
    const response = await fetch(`${baseUrl}/submissions?base64_encoded=true&wait=true`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        language_id: JUDGE0_LANG_IDS[language],
        source_code: Buffer.from(sourceCode, 'utf8').toString('base64'),
        cpu_time_limit: 3,
        wall_time_limit: 8,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Judge0 HTTP ${response.status}`);
    }
    const data = (await response.json()) as {
      stdout?: string | null;
      stderr?: string | null;
      compile_output?: string | null;
      time?: string | null;
      status?: { id?: number; description?: string };
    };
    const statusId = data.status?.id ?? 0;
    const timedOut = statusId === 5;
    const compileError = statusId === 6;
    return {
      ok: !compileError && !timedOut && statusId === 3,
      provider: rapidKey ? 'judge0-rapidapi' : 'judge0-ce',
      stdout: decodeBase64Utf8(data.stdout),
      stderr: decodeBase64Utf8(data.stderr),
      compileOutput: decodeBase64Utf8(data.compile_output),
      timedOut,
      runtimeMs: data.time ? Math.round(Number(data.time) * 1000) : Date.now() - start,
      statusDescription: data.status?.description,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function runViaPiston(
  sourceCode: string,
  language: JudgeLanguage,
): Promise<RawExecOutcome> {
  const rt = PISTON_RUNTIMES[language];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 14_000);
  try {
    const start = Date.now();
    const response = await fetch('https://emkc.org/api/v2/piston/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: rt.language,
        version: rt.version,
        files: [{ name: rt.fileName, content: sourceCode }],
        compile_timeout: 10_000,
        run_timeout: 3_500,
      }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`Piston HTTP ${response.status}`);
    }
    const data = (await response.json()) as {
      compile?: { stderr?: string; stdout?: string; code?: number };
      run?: { stdout?: string; stderr?: string; code?: number; signal?: string };
    };
    const elapsed = Date.now() - start;
    const compileErr =
      data.compile && data.compile.code !== 0
        ? data.compile.stderr || data.compile.stdout || 'Compilation failed'
        : '';
    const timedOut = data.run?.signal === 'SIGKILL';
    return {
      ok: !compileErr && !timedOut && (data.run?.code ?? 1) === 0,
      provider: 'piston',
      stdout: data.run?.stdout ?? '',
      stderr: data.run?.stderr ?? '',
      compileOutput: compileErr,
      timedOut,
      runtimeMs: elapsed,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function executeSource(
  sourceCode: string,
  language: JudgeLanguage,
): Promise<RawExecOutcome> {
  const errors: string[] = [];
  try {
    return await runViaJudge0(sourceCode, language);
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'Judge0 unavailable');
  }
  try {
    return await runViaPiston(sourceCode, language);
  } catch (err) {
    errors.push(err instanceof Error ? err.message : 'Piston unavailable');
  }
  return {
    ok: false,
    provider: 'unavailable',
    stdout: '',
    stderr: errors.join(' | '),
    compileOutput: '',
    runtimeMs: 0,
  };
}

function buildCacheKey(params: {
  problemId: string;
  language: JudgeLanguage;
  code: string;
  includeHidden: boolean;
  customRawArgs?: string;
}): string {
  return createHash('sha256')
    .update(
      JSON.stringify([
        'v2',
        params.problemId,
        params.language,
        params.code,
        params.includeHidden,
        params.customRawArgs ?? '',
      ]),
    )
    .digest('hex');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const allowed = await enforcePostOriginAndRateLimit(req, res, {
    prefix: 'execute',
    maxPerMin: 20,
  });
  if (!allowed) return;

  const { code, language, problemId, includeHidden = false, customRawArgs } =
    (req.body ?? {}) as ExecuteRequestBody;

  if (typeof code !== 'string' || code.length === 0 || code.length > 20_000) {
    return res.status(400).json({ error: 'Invalid code' });
  }
  if (typeof language !== 'string' || !['javascript', 'python', 'cpp', 'java'].includes(language)) {
    return res.status(400).json({ error: 'Unsupported language' });
  }
  if (typeof problemId !== 'string' || !Object.prototype.hasOwnProperty.call(CATALOG, problemId)) {
    return res.status(400).json({ error: 'Unknown problemId' });
  }
  if (customRawArgs !== undefined && (typeof customRawArgs !== 'string' || customRawArgs.length > 2_000)) {
    return res.status(400).json({ error: 'Invalid custom input' });
  }

  const problem = CATALOG[problemId];
  const validLang = language as JudgeLanguage;
  const cacheKey = buildCacheKey({
    problemId,
    language: validLang,
    code,
    includeHidden: Boolean(includeHidden),
    customRawArgs,
  });

  // Custom input run
  if (typeof customRawArgs === 'string') {
    const parsedArgs = parseArgsArray(customRawArgs);
    if (!parsedArgs.ok) {
      return res.status(200).json({
        ok: false,
        outputDisplay: '',
        logs: [],
        runtimeMs: 0,
        error: parsedArgs.error,
        provider: 'client-parse',
      });
    }

    const cachedCustom = (await getCachedJudgeResult(cacheKey)) as Record<string, unknown> | null;
    if (cachedCustom) {
      return res.status(200).json({ ...cachedCustom, cached: true });
    }

    const source = buildJudgeProgram(
      { fnName: problem.fnName, paramTypes: problem.paramTypes, returnType: problem.returnType },
      validLang,
      code,
      [{ id: 999, args: parsedArgs.args }],
    );
    const raw = await executeSource(source, validLang);
    if (raw.provider === 'unavailable') {
      return res.status(503).json({
        ok: false,
        busy: true,
        outputDisplay: '',
        logs: [],
        runtimeMs: 0,
        error: RUNNER_BUSY_MESSAGE,
        provider: 'unavailable',
      });
    }
    if (raw.compileOutput || raw.timedOut || (!raw.ok && raw.stderr)) {
      const errPayload = {
        ok: false,
        outputDisplay: '',
        logs: [],
        runtimeMs: raw.runtimeMs,
        timedOut: raw.timedOut,
        error: raw.timedOut
          ? 'Time Limit Exceeded (3.0s CPU cap)'
          : raw.compileOutput || raw.stderr || raw.statusDescription || 'Runtime Error',
        provider: raw.provider,
      };
      await setCachedJudgeResult(cacheKey, errPayload, JUDGE_CACHE_TTL_SEC);
      return res.status(200).json(errPayload);
    }

    const parsed = parseJudgeStdout(raw.stdout, [{ id: 999, expected: null }], 'exact', raw.runtimeMs);
    const single = parsed.results[0];
    const okPayload = {
      ok: !single?.error && single?.actualDisplay !== 'No output',
      outputDisplay: single?.actualDisplay ?? '',
      logs: single?.logs ?? [],
      runtimeMs: raw.runtimeMs,
      error: single?.error,
      provider: raw.provider,
    };
    await setCachedJudgeResult(cacheKey, okPayload, JUDGE_CACHE_TTL_SEC);
    return res.status(200).json(okPayload);
  }

  // Test suite run (visible only on Run, visible + server hidden cases on Submit)
  const targetCases = includeHidden
    ? problem.testCases
    : problem.testCases.filter((tc) => !tc.hidden);

  let payload = (await getCachedJudgeResult(cacheKey)) as {
    results: CaseResult[];
    allPassed: boolean;
    provider: string;
    timedOut?: boolean;
    compileError?: string;
    cached?: boolean;
  } | null;

  if (payload) {
    payload = { ...payload, cached: true };
  } else {
    const source = buildJudgeProgram(
      { fnName: problem.fnName, paramTypes: problem.paramTypes, returnType: problem.returnType },
      validLang,
      code,
      targetCases.map((tc) => ({ id: tc.id, args: tc.args })),
    );

    const raw = await executeSource(source, validLang);

    if (raw.provider === 'unavailable') {
      const idleResults: CaseResult[] = targetCases.map((tc) => ({
        id: tc.id,
        status: 'idle',
        actualDisplay: '—',
        logs: [],
        runtimeMs: 0,
      }));
      return res.status(503).json({
        results: idleResults,
        allPassed: false,
        busy: true,
        provider: 'unavailable',
        compileError: RUNNER_BUSY_MESSAGE,
      });
    }

    if (raw.compileOutput || raw.timedOut || (!raw.ok && raw.stderr && !raw.stdout.includes('__PF_CASE__'))) {
      const errMsg = raw.timedOut
        ? 'Time Limit Exceeded (3.0s CPU cap)'
        : raw.compileOutput || raw.stderr || raw.statusDescription || 'Runtime Error';
      const failResults: CaseResult[] = targetCases.map((tc) => ({
        id: tc.id,
        status: 'fail',
        actualDisplay: raw.timedOut ? 'TLE' : 'Error',
        logs: [],
        runtimeMs: raw.runtimeMs,
        error: errMsg,
      }));
      payload = {
        results: failResults,
        allPassed: false,
        provider: raw.provider,
        timedOut: raw.timedOut,
        compileError: errMsg,
      };
    } else {
      const evaluated = parseJudgeStdout(
        raw.stdout,
        targetCases.map((tc) => ({ id: tc.id, expected: tc.expected })),
        problem.compareMode ?? 'exact',
        raw.runtimeMs,
      );

      // Redact hidden case details before caching or sending to browser
      const sanitizedResults = (evaluated.results as CaseResult[]).map((r: CaseResult) => {
        const tc = targetCases.find((c) => c.id === r.id);
        if (tc?.hidden) {
          return {
            ...r,
            actualDisplay: r.status === 'pass' ? 'Hidden test passed' : 'Hidden test failed',
            logs: [],
          };
        }
        return r;
      });

      payload = {
        results: sanitizedResults,
        allPassed: evaluated.allPassed,
        provider: raw.provider,
      };
    }

    await setCachedJudgeResult(cacheKey, payload, JUDGE_CACHE_TTL_SEC);
  }

  // Authoritative server-side submission & XP award on leaderboard-counting Submit
  let serverSync: Record<string, unknown> | undefined;
  if (includeHidden) {
    const passedCount = payload.results.filter((r) => r.status === 'pass').length;
    const totalRuntime = payload.results.reduce((acc, r) => acc + r.runtimeMs, 0);
    serverSync = await recordVerifiedSubmissionToSupabase({
      req,
      problemId,
      patternId: problem.patternId,
      language: validLang,
      passed: payload.allPassed,
      passedCases: passedCount,
      totalCases: targetCases.length,
      runtimeMs: totalRuntime,
      xpReward: problem.xpReward,
    });
  }

  return res.status(200).json({
    ...payload,
    ...(serverSync ? { serverSync } : {}),
  });
}
