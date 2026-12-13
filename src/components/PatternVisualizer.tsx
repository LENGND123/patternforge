import { useEffect, useState } from 'react';
import type { PatternVisual } from '../types';

interface PatternVisualizerProps {
  visual: PatternVisual;
}

export function PatternVisualizer({ visual }: PatternVisualizerProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
  }, [visual.title]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= visual.steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1400);
    return () => window.clearInterval(timer);
  }, [playing, visual.steps.length]);

  const currentStep = visual.steps[stepIdx] ?? visual.steps[0];
  if (!currentStep) return null;

  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-[#00F0FF40] bg-[#0A0A12] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] tracking-[0.1em] text-[#00F0FF]">
            2 MIN VISUAL · {visual.title.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((prev) => Math.max(0, prev - 1));
            }}
            disabled={stepIdx === 0}
            className="cursor-pointer rounded-[8px] border border-[#FFFFFF17] px-2.5 py-1 text-[#9A9AB5] transition-colors hover:text-[#F2F2FA] disabled:opacity-40"
          >
            Prev
          </button>
          <button
            type="button"
            onClick={() => {
              if (stepIdx >= visual.steps.length - 1) {
                setStepIdx(0);
                setPlaying(true);
              } else {
                setPlaying((prev) => !prev);
              }
            }}
            className="cursor-pointer rounded-[8px] border border-[#00F0FF66] bg-[#00F0FF14] px-2.5 py-1 text-[#00F0FF]"
          >
            {playing ? 'Pause' : stepIdx >= visual.steps.length - 1 ? 'Replay' : 'Play'}
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setStepIdx((prev) => Math.min(visual.steps.length - 1, prev + 1));
            }}
            disabled={stepIdx >= visual.steps.length - 1}
            className="cursor-pointer rounded-[8px] border border-[#FFFFFF17] px-2.5 py-1 text-[#9A9AB5] transition-colors hover:text-[#F2F2FA] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Array / String Cells */}
      <div className="flex flex-wrap items-center gap-2 py-2">
        {visual.items.map((item, idx) => {
          const inWindow = idx >= currentStep.left && idx <= currentStep.right;
          const isLeft = idx === currentStep.left;
          const isRight = idx === currentStep.right;

          return (
            <div key={idx} className="flex flex-col items-center gap-1">
              <div
                className={`flex h-10 min-w-[40px] items-center justify-center rounded-[10px] border px-2 font-mono text-[14px] font-bold transition-all ${
                  inWindow
                    ? 'border-[#00F0FF] bg-[#00F0FF1F] text-[#F2F2FA]'
                    : 'border-[#FFFFFF17] bg-[#FFFFFF06] text-[#9A9AB5]'
                }`}
              >
                {item}
              </div>
              <div className="flex h-4 items-center gap-1 font-mono text-[10px]">
                {isLeft && <span className="text-[#FF3DCB]">L</span>}
                {isRight && <span className="text-[#00F0FF]">R</span>}
                {!isLeft && !isRight && <span className="text-[#9A9AB5]/50">{idx}</span>}
              </div>
            </div>
          );
        })}
      </div>

      {/* Step state & caption */}
      <div className="flex flex-col gap-1 border-t border-[#FFFFFF17] pt-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px]">
          <span className="text-[#00F0FF]">{currentStep.stateLabel}</span>
          <span className="text-[#9A9AB5]">
            Step {stepIdx + 1}/{visual.steps.length}
          </span>
        </div>
        <p className="text-[13px] leading-5 text-[#F2F2FA]">{currentStep.caption}</p>
      </div>
    </div>
  );
}
