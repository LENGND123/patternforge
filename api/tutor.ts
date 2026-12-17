import { GoogleGenAI } from '@google/genai';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  enforcePostOriginAndRateLimit,
  verifyOptionalSupabaseBearer,
} from './_guard.mjs';

interface TutorRequestBody {
  question?: string;
  history?: Array<{ sender: 'user' | 'ai'; text: string }>;
  problem?: {
    id?: string;
    title?: string;
    patternName?: string;
    difficulty?: string;
    description?: string;
    whyPattern?: string;
  };
  language?: string;
  explanationLang?: 'en' | 'hinglish';
  code?: string;
  failingCase?: {
    label?: string;
    inputDisplay?: string;
    expectedDisplay?: string;
    actualDisplay?: string;
    error?: string;
  };
}

const DEFAULT_MODEL = 'gemini-4-hydrogen';
const MAX_OUTPUT_TOKENS = 400;
const TUTOR_TIMEOUT_MS = 10_000;

const SYSTEM_INSTRUCTION = `You are PatternForge AI Tutor, a concise coding-interview mentor specializing in algorithmic patterns.
Rules:
1. Never give away the complete working solution unless the user explicitly says "show full code".
2. Anchor your advice in the problem's underlying pattern and invariant ("why this pattern works").
3. Inspect the user's code and failing test case if provided, and pinpoint the specific bug, state bug, boundary condition, or complexity bottleneck.
4. End with one crisp next-step nudge or question.
5. Keep responses concise (under 140 words) and practical.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const allowed = await enforcePostOriginAndRateLimit(req, res, {
    prefix: 'tutor',
    maxPerMin: 20,
  });
  if (!allowed) return;

  const body = (req.body ?? {}) as TutorRequestBody;
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question || question.length > 1_500) {
    return res.status(400).json({ error: 'Invalid or missing question' });
  }
  if (body.code !== undefined && (typeof body.code !== 'string' || body.code.length > 20_000)) {
    return res.status(400).json({ error: 'Invalid code' });
  }

  // Optional auth gate: when TUTOR_REQUIRE_AUTH=true, require verified Supabase bearer user
  if (process.env.TUTOR_REQUIRE_AUTH === 'true') {
    const auth = await verifyOptionalSupabaseBearer(req);
    if (!auth.userId) {
      return res.status(401).json({
        reply: null,
        source: 'rule-based',
        authRequired: true,
        error: 'Sign in required for AI tutor.',
      });
    }
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(200).json({
      reply: null,
      source: 'rule-based',
      missingKey: true,
    });
  }

  const modelId = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TUTOR_TIMEOUT_MS);

  try {
    const ai = new GoogleGenAI({ apiKey });
    const historySnippet = (body.history ?? [])
      .slice(-6)
      .map((m) => `${m.sender === 'user' ? 'Student' : 'Tutor'}: ${m.text}`)
      .join('\n');

    const codeSnippet = typeof body.code === 'string' ? body.code.slice(0, 4000) : '';
    const failing = body.failingCase
      ? `Failing case (${body.failingCase.label ?? 'Test'}): input=${body.failingCase.inputDisplay ?? ''}, expected=${body.failingCase.expectedDisplay ?? ''}, actual=${body.failingCase.actualDisplay ?? 'N/A'}${body.failingCase.error ? `, error=${body.failingCase.error}` : ''}`
      : 'No failing case attached.';

    const promptInput = [
      `Problem: ${body.problem?.title ?? 'Unknown'} (${body.problem?.patternName ?? 'Pattern'}, ${body.problem?.difficulty ?? 'M'})`,
      body.problem?.description ? `Statement: ${body.problem.description}` : '',
      body.problem?.whyPattern ? `Core pattern insight: ${body.problem.whyPattern}` : '',
      `Language: ${body.language ?? 'javascript'}`,
      failing,
      codeSnippet ? `Student code:\n\`\`\`${body.language ?? 'javascript'}\n${codeSnippet}\n\`\`\`` : '',
      historySnippet ? `Recent chat:\n${historySnippet}` : '',
      `Student question: ${question}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const langStyle =
      body.explanationLang === 'hinglish'
        ? 'Language style: Reply in natural Indian-developer Hinglish (mix conversational Hindi + English DSA terms naturally, like "Bhai, yahan single if ki jagah while loop lagega").'
        : 'Language style: Reply in crisp, direct English.';

    const interaction = await ai.interactions.create(
      {
        model: modelId,
        system_instruction: `${SYSTEM_INSTRUCTION}\n${langStyle}`,
        input: promptInput,
        store: false,
        generation_config: {
          thinking_level: 'low',
          max_output_tokens: MAX_OUTPUT_TOKENS,
        },
      },
      { signal: controller.signal },
    );

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      return res.status(200).json({
        reply: null,
        source: 'rule-based',
        error: 'Empty response from Gemini',
      });
    }

    return res.status(200).json({
      reply: replyText,
      source: 'gemini',
      model: modelId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini request failed';
    return res.status(200).json({
      reply: null,
      source: 'rule-based',
      error: message,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
