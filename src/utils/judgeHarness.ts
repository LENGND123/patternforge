import type { ParamType, Problem, ReturnType, SupportedLanguage, TestCase } from '../types.ts';
import { deepEqual, formatOutput, type CaseResult } from './codeEvaluator.ts';

export interface JudgeSpec {
  fnName: string;
  paramTypes: ParamType[];
  returnType: ReturnType;
}

export const CASE_MARKER_PREFIX = '__PF_CASE__';

function escapeCppString(s: string): string {
  return s
    .replace(/\\/g, '\\\\')
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t');
}

function toCppLiteral(value: unknown, type: ParamType): string {
  switch (type) {
    case 'int':
      return String(Math.trunc(Number(value) || 0));
    case 'float':
      return String(Number(value) || 0);
    case 'bool':
      return value ? 'true' : 'false';
    case 'string':
      return `string("${escapeCppString(String(value ?? ''))}")`;
    case 'int[]': {
      const arr = Array.isArray(value) ? value : [];
      return `vector<int>{${arr.map((n) => Math.trunc(Number(n) || 0)).join(', ')}}`;
    }
    case 'string[]': {
      const arr = Array.isArray(value) ? value : [];
      return `vector<string>{${arr.map((s) => `string("${escapeCppString(String(s ?? ''))}")`).join(', ')}}`;
    }
    case 'int[][]': {
      const rows = Array.isArray(value) ? value : [];
      const body = rows
        .map((r) => `{${(Array.isArray(r) ? r : []).map((n) => Math.trunc(Number(n) || 0)).join(', ')}}`)
        .join(', ');
      return `vector<vector<int>>{${body}}`;
    }
    case 'string[][]': {
      const rows = Array.isArray(value) ? value : [];
      const body = rows
        .map((r) => `{${(Array.isArray(r) ? r : []).map((s) => `string("${escapeCppString(String(s ?? ''))}")`).join(', ')}}`)
        .join(', ');
      return `vector<vector<string>>{${body}}`;
    }
  }
}

function toCppVarType(type: ParamType): string {
  switch (type) {
    case 'int':
      return 'int';
    case 'float':
      return 'double';
    case 'bool':
      return 'bool';
    case 'string':
      return 'string';
    case 'int[]':
      return 'vector<int>';
    case 'string[]':
      return 'vector<string>';
    case 'int[][]':
      return 'vector<vector<int>>';
    case 'string[][]':
      return 'vector<vector<string>>';
  }
}

function toJavaLiteral(value: unknown, type: ParamType): string {
  switch (type) {
    case 'int':
      return String(Math.trunc(Number(value) || 0));
    case 'float':
      return String(Number(value) || 0);
    case 'bool':
      return value ? 'true' : 'false';
    case 'string':
      return `"${escapeCppString(String(value ?? ''))}"`;
    case 'int[]': {
      const arr = Array.isArray(value) ? value : [];
      return `new int[]{${arr.map((n) => Math.trunc(Number(n) || 0)).join(', ')}}`;
    }
    case 'string[]': {
      const arr = Array.isArray(value) ? value : [];
      return `new String[]{${arr.map((s) => `"${escapeCppString(String(s ?? ''))}"`).join(', ')}}`;
    }
    case 'int[][]': {
      const rows = Array.isArray(value) ? value : [];
      const body = rows
        .map((r) => `{${(Array.isArray(r) ? r : []).map((n) => Math.trunc(Number(n) || 0)).join(', ')}}`)
        .join(', ');
      return `new int[][]{${body}}`;
    }
    case 'string[][]': {
      const rows = Array.isArray(value) ? value : [];
      const inner = rows
        .map((r) => `Arrays.asList(${(Array.isArray(r) ? r : []).map((s) => `"${escapeCppString(String(s ?? ''))}"`).join(', ')})`)
        .join(', ');
      return `new ArrayList<>(Arrays.asList(${inner}))`;
    }
  }
}

export function buildJudgeProgram(
  spec: JudgeSpec,
  language: Exclude<SupportedLanguage, 'javascript'>,
  userCode: string,
  cases: Pick<TestCase, 'id' | 'args'>[],
): string {
  if (language === 'python') {
    const serializedCases = JSON.stringify(cases.map((c) => ({ id: c.id, args: c.args })));
    const safeJsonLiteral = JSON.stringify(serializedCases);
    return `import json
import sys
from typing import *

${userCode}

def __pf_run():
    cases = json.loads(${safeJsonLiteral})
    fn = getattr(Solution(), ${JSON.stringify(spec.fnName)}) if 'Solution' in globals() else globals()[${JSON.stringify(spec.fnName)}]
    for tc in cases:
        res = fn(*tc['args'])
        sys.stdout.flush()
        print(f"${CASE_MARKER_PREFIX}{tc['id']}__" + json.dumps(res))

if __name__ == '__main__':
    __pf_run()
`;
  }

  if (language === 'cpp') {
    const caseBlocks = cases
      .map((tc, idx) => {
        const argLines = tc.args
          .map((arg, aIdx) => {
            const pType = spec.paramTypes[aIdx] ?? 'int';
            return `        ${toCppVarType(pType)} a_${idx}_${aIdx} = ${toCppLiteral(arg, pType)};`;
          })
          .join('\n');
        const argNames = tc.args.map((_, aIdx) => `a_${idx}_${aIdx}`).join(', ');
        return `    {\n${argLines}\n        auto res_${idx} = sol.${spec.fnName}(${argNames});\n        cout << "${CASE_MARKER_PREFIX}${tc.id}__" << __pf_json(res_${idx}) << "\\n";\n    }`;
      })
      .join('\n');

    return `#include <iostream>
#include <vector>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <map>
#include <set>
#include <algorithm>
#include <queue>
#include <stack>
#include <cmath>
#include <climits>
#include <sstream>
#include <numeric>
#include <functional>
using namespace std;

string __pf_esc(const string& s) {
    string out = "\\"";
    for (char ch : s) {
        if (ch == '\\\\') out += "\\\\\\\\";
        else if (ch == '"') out += "\\\\\\"";
        else if (ch == '\\n') out += "\\\\n";
        else if (ch == '\\r') out += "\\\\r";
        else if (ch == '\\t') out += "\\\\t";
        else out += ch;
    }
    out += "\\"";
    return out;
}
string __pf_json(int v) { return to_string(v); }
string __pf_json(long long v) { return to_string(v); }
string __pf_json(double v) { ostringstream os; os << v; return os.str(); }
string __pf_json(bool v) { return v ? "true" : "false"; }
string __pf_json(const string& v) { return __pf_esc(v); }
template <typename T>
string __pf_json(const vector<T>& vec) {
    string out = "[";
    for (size_t i = 0; i < vec.size(); ++i) {
        if (i) out += ",";
        out += __pf_json(vec[i]);
    }
    out += "]";
    return out;
}

${userCode}

int main() {
    Solution sol;
${caseBlocks}
    return 0;
}
`;
  }

  // java
  const sanitizedJava = userCode
    .replace(/^\s*import\s+[^;]+;\s*$/gm, '')
    .replace(/\bpublic\s+class\s+Solution\b/g, 'class Solution');

  const javaCaseBlocks = cases
    .map((tc) => {
      const argExprs = tc.args
        .map((arg, aIdx) => toJavaLiteral(arg, spec.paramTypes[aIdx] ?? 'int'))
        .join(', ');
      return `        {
            var res = sol.${spec.fnName}(${argExprs});
            System.out.println("${CASE_MARKER_PREFIX}${tc.id}__" + __pfJson(res));
        }`;
    })
    .join('\n');

  return `import java.util.*;

${sanitizedJava}

public class Main {
    private static String __pfEsc(String s) {
        if (s == null) return "null";
        StringBuilder sb = new StringBuilder("\\"");
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (c == '\\\\') sb.append("\\\\\\\\");
            else if (c == '"') sb.append("\\\\\\"");
            else if (c == '\\n') sb.append("\\\\n");
            else if (c == '\\r') sb.append("\\\\r");
            else if (c == '\\t') sb.append("\\\\t");
            else sb.append(c);
        }
        sb.append("\\"");
        return sb.toString();
    }

    private static String __pfJson(int v) { return Integer.toString(v); }
    private static String __pfJson(long v) { return Long.toString(v); }
    private static String __pfJson(double v) { return Double.toString(v); }
    private static String __pfJson(boolean v) { return v ? "true" : "false"; }
    private static String __pfJson(String v) { return __pfEsc(v); }
    private static String __pfJson(int[] arr) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(arr[i]);
        }
        return sb.append("]").toString();
    }
    private static String __pfJson(int[][] mat) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < mat.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(__pfJson(mat[i]));
        }
        return sb.append("]").toString();
    }
    private static String __pfJson(String[][] mat) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < mat.length; i++) {
            if (i > 0) sb.append(",");
            sb.append("[");
            for (int j = 0; j < mat[i].length; j++) {
                if (j > 0) sb.append(",");
                sb.append(__pfEsc(mat[i][j]));
            }
            sb.append("]");
        }
        return sb.append("]").toString();
    }
    private static String __pfJson(List<?> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            Object item = list.get(i);
            if (item instanceof String s) sb.append(__pfEsc(s));
            else if (item instanceof List<?> nested) sb.append(__pfJson(nested));
            else sb.append(String.valueOf(item));
        }
        return sb.append("]").toString();
    }

    public static void main(String[] args) {
        Solution sol = new Solution();
${javaCaseBlocks}
    }
}
`;
}

export function parseJudgeStdout(
  stdout: string,
  cases: Pick<TestCase, 'id' | 'expected'>[],
  compareMode: Problem['compareMode'] = 'exact',
  runtimeMsTotal = 0,
): { results: CaseResult[]; allPassed: boolean } {
  const lines = stdout.replace(/\r\n/g, '\n').split('\n');
  const perCaseLogs = new Map<number, string[]>();
  const perCaseValue = new Map<number, { ok: boolean; value?: unknown; raw?: string }>();
  let bufferedLogs: string[] = [];

  for (const line of lines) {
    if (line.startsWith(CASE_MARKER_PREFIX)) {
      const rest = line.slice(CASE_MARKER_PREFIX.length);
      const sepIdx = rest.indexOf('__');
      if (sepIdx > 0) {
        const caseId = Number(rest.slice(0, sepIdx));
        const jsonPart = rest.slice(sepIdx + 2);
        perCaseLogs.set(caseId, bufferedLogs);
        bufferedLogs = [];
        try {
          perCaseValue.set(caseId, { ok: true, value: JSON.parse(jsonPart), raw: jsonPart });
        } catch {
          perCaseValue.set(caseId, { ok: false, raw: jsonPart });
        }
        continue;
      }
    }
    if (line.trim().length > 0) {
      bufferedLogs.push(line);
    }
  }

  const perCaseMs = cases.length > 0 ? Math.max(1, Math.round(runtimeMsTotal / cases.length)) : 0;
  let allPassed = true;

  const results: CaseResult[] = cases.map((tc) => {
    const parsed = perCaseValue.get(tc.id);
    const logs = perCaseLogs.get(tc.id) ?? [];
    if (!parsed) {
      allPassed = false;
      return {
        id: tc.id,
        status: 'fail',
        actualDisplay: 'No output',
        logs,
        runtimeMs: perCaseMs,
        error: 'Execution stopped before returning a result for this test case.',
      };
    }
    if (!parsed.ok) {
      allPassed = false;
      return {
        id: tc.id,
        status: 'fail',
        actualDisplay: parsed.raw ?? 'Invalid JSON',
        logs,
        runtimeMs: perCaseMs,
        error: 'Could not serialize return value.',
      };
    }
    const passed = deepEqual(parsed.value, tc.expected, compareMode);
    if (!passed) allPassed = false;
    return {
      id: tc.id,
      status: passed ? 'pass' : 'fail',
      actualDisplay: formatOutput(parsed.value),
      logs,
      runtimeMs: perCaseMs,
    };
  });

  return { results, allPassed };
}
