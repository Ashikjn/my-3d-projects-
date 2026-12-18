import React from 'react';
import type { SrtCue } from '../types/manifest';

interface BanglaCaptionOverlayProps {
  cue: SrtCue | null;
  fallbackText: string;
  srtProgress: number;
  shotId: string;
  visible?: boolean;
}

export const BanglaCaptionOverlay: React.FC<BanglaCaptionOverlayProps> = ({
  cue,
  fallbackText,
  srtProgress,
  visible = true,
}) => {
  if (!visible) return null;
  const text = cue?.text || fallbackText;
  if (!text) return null;

  const words = text.split(/\s+/).filter(Boolean);
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor(srtProgress * words.length),
  );

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-[13%] z-10 flex justify-center px-5"
      aria-live="off"
    >
      <div className="max-w-[92%] rounded-xl bg-[#0F1419]/88 px-4 py-2.5 text-center shadow-lg border border-white/10">
        <p className="font-bangla text-[clamp(16px,2.35vh,26px)] font-bold leading-[1.35] tracking-normal text-white">
          {words.map((word, idx) => {
            const isActive = idx <= activeWordIdx;
            return (
              <span
                key={`${idx}-${word}`}
                className={
                  isActive ? 'text-[#F2C94C]' : 'text-[#F4F6F8]'
                }
              >
                {word}
                {idx < words.length - 1 ? ' ' : ''}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
};
