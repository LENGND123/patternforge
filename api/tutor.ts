import { GoogleGenAI } from '@google/genai';
import type { VercelRequest, VercelResponse } from '@vercel/node';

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

const SYSTEM_INSTRUCTION = `You are PatternForge AI Tutor, a concise coding-interview mentor specializing in algorithmic patterns.
Rules:
1. Never give away the complete working solution unless the user explicitly says "show full code".
2. Anchor your advice in the problem's underlying pattern and invariant ("why this pattern works").
3. Inspect the user's code and failing test case if provided, and pinpoint the specific bug, state bug, boundary condition, or complexity bottleneck.
4. End with one crisp next-step nudge or question.
5. Keep responses concise (under 140 words) and practical.`;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = (req.body ?? {}) as TutorRequestBody;
  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question) {
    return res.status(400).json({ error: 'Missing question' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(200).json({
      reply: null,
      source: 'rule-based',
      missingKey: true,
    });
  }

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

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      system_instruction: `${SYSTEM_INSTRUCTION}\n${langStyle}`,
      input: promptInput,
      store: false,
    });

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
      model: 'gemini-4-hydrogen',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gemini request failed';
    return res.status(200).json({
      reply: null,
      source: 'rule-based',
      error: message,
    });
  }
}
