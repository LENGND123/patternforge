import type { ParamType, Problem, ReturnType, SupportedLanguage } from '../types.ts';

export function inferParamNames(starterCode: string, fallbackCount: number): string[] {
  const match = starterCode.match(/function\s+\w+\s*\(([^)]*)\)/);
  if (match && match[1].trim()) {
    return match[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return Array.from({ length: fallbackCount }, (_, idx) => `arg${idx + 1}`);
}

export function inferParamType(value: unknown): ParamType {
  if (typeof value === 'boolean') return 'bool';
  if (typeof value === 'number') return Number.isInteger(value) ? 'int' : 'float';
  if (typeof value === 'string') return 'string';
  if (Array.isArray(value)) {
    if (value.length === 0) return 'int[]';
    if (Array.isArray(value[0])) {
      if (value[0].length > 0 && typeof value[0][0] === 'string') return 'string[][]';
      return 'int[][]';
    }
    if (typeof value[0] === 'string') return 'string[]';
    return 'int[]';
  }
  return 'int[]';
}

export function inferReturnType(value: unknown): ReturnType {
  if (typeof value === 'boolean') return 'bool';
  if (typeof value === 'number') return Number.isInteger(value) ? 'int' : 'float';
  if (typeof value === 'string') return 'string';
  if (Array.isArray(value)) {
    if (value.length === 0) return 'int[]';
    if (Array.isArray(value[0])) {
      if (value[0].length > 0 && typeof value[0][0] === 'string') return 'string[][]';
      return 'int[][]';
    }
    return 'int[]';
  }
  return 'int';
}

export function resolveSignature(problem: Problem): {
  paramNames: string[];
  paramTypes: ParamType[];
  returnType: ReturnType;
} {
  const sample = problem.testCases[0];
  const args = sample?.args ?? [];
  const paramNames =
    problem.paramNames && problem.paramNames.length === args.length
      ? problem.paramNames
      : inferParamNames(problem.starterCode, args.length);

  const paramTypes =
    problem.paramTypes && problem.paramTypes.length === args.length
      ? problem.paramTypes
      : args.map((arg) => inferParamType(arg));

  const returnType = problem.returnType ?? inferReturnType(sample?.expected);

  return { paramNames, paramTypes, returnType };
}

function toCppType(t: ParamType | ReturnType): string {
  switch (t) {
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

function toJavaType(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int':
      return 'int';
    case 'float':
      return 'double';
    case 'bool':
      return 'boolean';
    case 'string':
      return 'String';
    case 'int[]':
      return 'int[]';
    case 'string[]':
      return 'String[]';
    case 'int[][]':
      return 'int[][]';
    case 'string[][]':
      return 'List<List<String>>';
  }
}

function toPythonHint(t: ParamType | ReturnType): string {
  switch (t) {
    case 'int':
      return 'int';
    case 'float':
      return 'float';
    case 'bool':
      return 'bool';
    case 'string':
      return 'str';
    case 'int[]':
      return 'list[int]';
    case 'string[]':
      return 'list[str]';
    case 'int[][]':
      return 'list[list[int]]';
    case 'string[][]':
      return 'list[list[str]]';
  }
}

function defaultReturnExpr(t: ReturnType, lang: Exclude<SupportedLanguage, 'javascript'>): string {
  if (lang === 'python') {
    if (t === 'int') return '0';
    if (t === 'float') return '0.0';
    if (t === 'bool') return 'False';
    if (t === 'string') return '""';
    return '[]';
  }
  if (lang === 'cpp') {
    if (t === 'int') return '0';
    if (t === 'float') return '0.0';
    if (t === 'bool') return 'false';
    if (t === 'string') return '""';
    return '{}';
  }
  // java
  if (t === 'int') return '0';
  if (t === 'float') return '0.0';
  if (t === 'bool') return 'false';
  if (t === 'string') return '""';
  if (t === 'int[]') return 'new int[0]';
  if (t === 'int[][]') return 'new int[0][0]';
  return 'new ArrayList<>()';
}

export function getStarterCodeForLanguage(
  problem: Problem,
  language: SupportedLanguage,
): string {
  if (language === 'javascript') {
    return problem.starterCode;
  }
  const explicit = problem.starterByLang?.[language];
  if (explicit) return explicit;

  const { paramNames, paramTypes, returnType } = resolveSignature(problem);

  if (language === 'python') {
    const params = paramNames
      .map((name, i) => `${name}: ${toPythonHint(paramTypes[i] ?? 'int')}`)
      .join(', ');
    return `def ${problem.fnName}(${params}) -> ${toPythonHint(returnType)}:
    # Pattern: ${problem.patternName}
    # TODO: ${problem.whyPattern}
    return ${defaultReturnExpr(returnType, 'python')}
`;
  }

  if (language === 'cpp') {
    const params = paramNames
      .map((name, i) => {
        const cppT = toCppType(paramTypes[i] ?? 'int');
        const needsRef = cppT.startsWith('vector<') || cppT === 'string';
        return `${cppT}${needsRef ? '&' : ''} ${name}`;
      })
      .join(', ');
    return `class Solution {
public:
    ${toCppType(returnType)} ${problem.fnName}(${params}) {
        // Pattern: ${problem.patternName}
        // TODO: ${problem.whyPattern}
        return ${defaultReturnExpr(returnType, 'cpp')};
    }
};
`;
  }

  // java
  const params = paramNames
    .map((name, i) => `${toJavaType(paramTypes[i] ?? 'int')} ${name}`)
    .join(', ');
  return `class Solution {
    public ${toJavaType(returnType)} ${problem.fnName}(${params}) {
        // Pattern: ${problem.patternName}
        // TODO: ${problem.whyPattern}
        return ${defaultReturnExpr(returnType, 'java')};
    }
}
`;
}
