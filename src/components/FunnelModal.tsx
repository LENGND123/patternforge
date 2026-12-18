import { useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import { getAnalyticsProviders, getLocalFunnelCounts } from '../utils/analytics';

interface FunnelModalProps {
  open: boolean;
  onClose: () => void;
  totalSolved: number;
  totalProblems: number;
  accuracyPct: number;
  quizAttempts: number;
}

export function FunnelModal({
  open,
  onClose,
  totalSolved,
  totalProblems,
  accuracyPct,
  quizAttempts,
}: FunnelModalProps) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;

  const counts = getLocalFunnelCounts();
  const providers = getAnalyticsProviders();

  const steps = [
    { label: 'App Loaded', value: counts.app_loaded ?? 0, color: '#00F0FF' },
    { label: 'Quiz Gate / Drill Shown', value: counts.pattern_quiz_shown ?? 0, color: '#00F0FF' },
    { label: 'Quiz Answered', value: counts.pattern_quiz_answered ?? 0, color: '#3DDC97' },
    { label: 'Quiz Skipped', value: counts.pattern_quiz_skipped ?? 0, color: '#FFB020' },
    { label: 'Quick Run', value: counts.code_run ?? 0, color: '#00F0FF' },
    { label: 'Server Submit', value: counts.code_submit ?? 0, color: '#FF3DCB' },
  ];
  const peak = Math.max(1, ...steps.map((s) => s.value));

  const copySummary = async () => {
    const lines = [
      `PatternForge Funnel Snapshot (${new Date().toISOString().slice(0, 10)})`,
      `Solved: ${totalSolved}/${totalProblems} · Recognition Acc: ${quizAttempts > 0 ? `${accuracyPct}%` : 'N/A'}`,
      ...steps.map((s) => `- ${s.label}: ${s.value}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pf-funnel-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040409CC] p-4 backdrop-blur-sm"
    >
      <div className="flex w-full max-w-[520px] flex-col gap-4 rounded-[22px] border border-[#00F0FF44] bg-[#0C0C16] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#00F0FF]">
              DROP-OFF FUNNEL &amp; TELEMETRY
            </span>
            <h2 id="pf-funnel-title" className="text-[22px] font-bold text-[#F2F2FA]">
              Browser Funnel Inspector
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close funnel dialog"
            className="cursor-pointer rounded-full border border-[#FFFFFF1F] px-3 py-1 font-mono text-[12px] text-[#9A9AB5] hover:text-[#F2F2FA]"
          >
            ✕
          </button>
        </div>

        {/* Provider Status Pills */}
        <div className="flex flex-wrap gap-2 font-mono text-[11px]">
          <span
            className={`rounded-full border px-2.5 py-1 ${
              providers.posthog
                ? 'border-[#38E58D55] bg-[#38E58D14] text-[#38E58D]'
                : 'border-[#FFFFFF1A] bg-[#FFFFFF08] text-[#9A9AB5]'
            }`}
          >
            PostHog: {providers.posthog ? 'LIVE' : 'Set VITE_POSTHOG_KEY'}
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 ${
              providers.plausible
                ? 'border-[#38E58D55] bg-[#38E58D14] text-[#38E58D]'
                : 'border-[#FFFFFF1A] bg-[#FFFFFF08] text-[#9A9AB5]'
            }`}
          >
            Plausible: {providers.plausible ? 'LIVE' : 'Set VITE_PLAUSIBLE_DOMAIN'}
          </span>
          <span
            className={`rounded-full border px-2.5 py-1 ${
              isSupabaseConfigured
                ? 'border-[#38E58D55] bg-[#38E58D14] text-[#38E58D]'
                : 'border-[#FFFFFF1A] bg-[#FFFFFF08] text-[#9A9AB5]'
            }`}
          >
            Supabase: {isSupabaseConfigured ? 'CONNECTED' : 'Local Mode'}
          </span>
        </div>

        {/* Funnel Bars */}
        <div className="flex flex-col gap-2.5 rounded-[14px] border border-[#FFFFFF14] bg-[#07070D] p-4">
          {steps.map((s) => {
            const pct = Math.round((s.value / peak) * 100);
            return (
              <div key={s.label} className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-[#D7D7E8]">{s.label}</span>
                  <span style={{ color: s.color }} className="font-semibold">
                    {s.value}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#FFFFFF12]">
                  <div
                    style={{ width: `${pct}%`, backgroundColor: s.color }}
                    className="h-2 rounded-full transition-all"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] text-[#9A9AB5]">
            Counts reflect local browser session telemetry; full cohort retention runs in PostHog/Plausible.
          </span>
          <button
            type="button"
            onClick={() => void copySummary()}
            className="shrink-0 cursor-pointer rounded-full bg-[#00F0FF] px-4 py-1.5 font-mono text-[11px] font-semibold text-[#07070D]"
          >
            {copied ? 'Copied!' : 'Copy Snapshot'}
          </button>
        </div>
      </div>
    </div>
  );
}
