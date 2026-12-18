import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Pause,
  Play,
  RotateCcw,
  Square,
  Subtitles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ResolvedShot } from '../types/manifest';

interface ControlDockProps {
  isPlaying: boolean;
  isMuted: boolean;
  showSubtitles: boolean;
  isExporting: boolean;
  exportProgress: number;
  exportPhase?: string;
  collapsed: boolean;
  currentTime: number;
  totalDuration: number;
  shots: ResolvedShot[];
  activeShotIndex: number;
  onTogglePlay: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onToggleSubtitles: () => void;
  onSeek: (timeSec: number) => void;
  onToggleCollapse: () => void;
  onStartExport: (includeSubtitles: boolean) => void;
  onStopExport: () => void;
}

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  return `${String(mins).padStart(2, '0')}:${rem.toFixed(1).padStart(4, '0')}`;
}

export const ControlDock: React.FC<ControlDockProps> = ({
  isPlaying,
  isMuted,
  showSubtitles,
  isExporting,
  exportProgress,
  exportPhase = 'Rendering MP4...',
  collapsed,
  currentTime,
  totalDuration,
  shots,
  activeShotIndex,
  onTogglePlay,
  onRestart,
  onToggleMute,
  onToggleSubtitles,
  onSeek,
  onToggleCollapse,
  onStartExport,
  onStopExport,
}) => {
  const activeShot = shots[activeShotIndex];
  const pct = totalDuration > 0 ? (currentTime / totalDuration) * 100 : 0;

  return (
    <div className="fixed bottom-4 left-1/2 z-30 flex w-[min(900px,95vw)] -translate-x-1/2 flex-col items-center">
      <button
        type="button"
        onClick={onToggleCollapse}
        className="mb-1.5 flex items-center gap-1.5 rounded-t-lg border border-b-0 border-white/12 bg-[#161D24] px-3 py-1 text-xs font-medium text-[#C2CCD6] transition-colors hover:text-white whitespace-nowrap shrink-0"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3.5 w-3.5" />
            <span>Show Controls</span>
          </>
        ) : (
          <>
            <ChevronDown className="h-3.5 w-3.5" />
            <span>Hide Controls</span>
          </>
        )}
      </button>

      {!collapsed && (
        <div className="w-full rounded-xl border border-white/12 bg-[#161D24] p-3.5 shadow-2xl">
          {/* Top transport row */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onTogglePlay}
                disabled={isExporting}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="flex h-9 items-center gap-1.5 rounded-lg bg-[#E07A3F] px-3.5 text-xs font-semibold text-[#0F1419] transition-colors hover:bg-[#EB8A52] disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Play</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onRestart}
                disabled={isExporting}
                aria-label="Restart"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#1E2730] text-[#D0D8E0] transition-colors hover:bg-[#27323E] hover:text-white disabled:opacity-50 shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#1E2730] text-[#D0D8E0] transition-colors hover:bg-[#27323E] hover:text-white shrink-0"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4 text-[#D94E41]" />
                ) : (
                  <Volume2 className="h-4 w-4 text-[#6BCB77]" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleSubtitles}
                aria-label={showSubtitles ? 'Hide subtitles' : 'Show subtitles'}
                title={showSubtitles ? 'Subtitles On (click to hide)' : 'Subtitles Off (click to show)'}
                className={`flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  showSubtitles
                    ? 'border-[#F2C94C]/40 bg-[#F2C94C]/15 text-[#F2C94C] hover:bg-[#F2C94C]/25'
                    : 'border-white/10 bg-[#1E2730] text-[#8D99A6] hover:bg-[#27323E] hover:text-white'
                }`}
              >
                <Subtitles className="h-3.5 w-3.5" />
                <span>{showSubtitles ? 'CC On' : 'CC Off'}</span>
              </button>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-center px-2">
              {activeShot && (
                <div className="truncate text-xs text-[#A8B3BE]">
                  <span className="font-semibold text-white">
                    {activeShot.id.replace('shot_', 'Shot ').toUpperCase()}
                  </span>
                  <span className="mx-2 text-white/30">·</span>
                  <span>{activeShot.label}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="font-mono-num text-xs text-[#C2CCD6]">
                {formatClock(currentTime)} / {formatClock(totalDuration)}
              </span>

              {isExporting ? (
                <button
                  type="button"
                  onClick={onStopExport}
                  className="flex h-9 items-center gap-1.5 rounded-lg bg-[#D94E41] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#E45D50] whitespace-nowrap shrink-0"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  <span>
                    {exportPhase} {Math.round(exportProgress * 100)}%
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onStartExport(true)}
                    title="Download 1080×1920 MP4 with burned-in Bangla subtitles"
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#1E2730] px-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2A3642] whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>MP4 (Subs)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartExport(false)}
                    title="Download clean 1080×1920 MP4 without subtitles"
                    className="flex h-9 items-center gap-1.5 rounded-lg border border-[#5CA9E6]/35 bg-[#1B2B3A] px-2.5 text-xs font-semibold text-[#90E0EF] transition-colors hover:bg-[#243B50] hover:text-white whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>MP4 (No Subs)</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Scrubbable timeline with shot markers */}
          <div className="relative mt-3 flex items-center">
            <div className="pointer-events-none absolute inset-x-0 h-1.5 overflow-hidden rounded-full bg-[#26313B]">
              <div
                className="h-full bg-[#F2C94C]"
                style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}
              />
              {shots.slice(1).map((shot) => {
                const leftPct = (shot.resolvedStartSec / Math.max(1, totalDuration)) * 100;
                return (
                  <span
                    key={shot.id}
                    className="absolute top-0 h-full w-px bg-[#0F1419]/80"
                    style={{ left: `${leftPct}%` }}
                  />
                );
              })}
            </div>
            <input
              type="range"
              min={0}
              max={totalDuration || 112.8}
              step={0.05}
              value={currentTime}
              disabled={isExporting}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label="Animation timeline scrubber"
              className="timeline-scrubber relative z-10 w-full"
            />
          </div>

          {/* Compact 14-shot chapter strip */}
          <div className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5">
            {shots.map((shot, idx) => {
              const isActive = idx === activeShotIndex;
              return (
                <button
                  key={shot.id}
                  type="button"
                  disabled={isExporting}
                  onClick={() => onSeek(shot.resolvedStartSec + 0.01)}
                  title={`${shot.label} (${formatClock(shot.resolvedStartSec)})`}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#F2C94C] text-[#0F1419] font-semibold'
                      : 'bg-[#1E2730] text-[#9BA7B4] hover:bg-[#27333F] hover:text-white'
                  }`}
                >
                  {shot.id.replace('shot_', '').toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
