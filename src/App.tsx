import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VideoAudioEngine } from './audioEngine';
import { BanglaCaptionOverlay } from './components/BanglaCaptionOverlay';
import { ControlDock } from './components/ControlDock';
import {
  canUseWebCodecsMp4,
  drawBanglaCaptionOnCanvas,
  exportVideoToMp4,
} from './mp4Exporter';
import { SceneDirector } from './three/SceneDirector';
import {
  computeActiveShotState,
  parseSrt,
  resolveTimeline,
} from './timelineResolver';
import type {
  ActiveShotState,
  ResolvedTimeline,
  SceneManifest,
} from './types/manifest';

const MANIFEST_URL =
  '/assets/aistudio/dairy_farm_JASON_FILE_SCENE_8a8d6e68.json';
const SRT_URL = '/assets/aistudio/cow_srt_e947a035.txt';

declare global {
  interface Window {
    setAnimationTime?: (seconds: number) => void;
    sceneReady?: boolean;
  }
}

export default function App() {
  const isRenderMode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('render') === '1';
  }, []);

  const hideSubsParam = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('noSubtitles') === '1';
  }, []);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const directorRef = useRef<SceneDirector | null>(null);
  const audioRef = useRef<VideoAudioEngine | null>(null);
  const timelineRef = useRef<ResolvedTimeline | null>(null);

  const [timeline, setTimeline] = useState<ResolvedTimeline | null>(null);
  const [shotState, setShotState] = useState<ActiveShotState | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(!hideSubsParam);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportPhase, setExportPhase] = useState('Rendering MP4...');
  const [loadError, setLoadError] = useState<string | null>(null);

  const playStateRef = useRef({
    playing: false,
    currentTime: 0,
    lastFrameMs: 0,
    exporting: false,
  });

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);

  const renderAtTime = useCallback((seconds: number) => {
    const tl = timelineRef.current;
    const director = directorRef.current;
    if (!tl || !director) return;

    const clamped = Math.max(0, Math.min(seconds, tl.totalDurationSec));
    playStateRef.current.currentTime = clamped;
    const state = computeActiveShotState(tl, clamped);
    director.applyState(state);
    setShotState(state);
  }, []);

  // Boot Three.js director, load manifest + SRT + audio + fonts
  useEffect(() => {
    let cancelled = false;
    window.sceneReady = false;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const director = new SceneDirector(canvas, 1080, 1920);
    directorRef.current = director;

    const audio = new VideoAudioEngine();
    audioRef.current = audio;

    async function init() {
      try {
        const [manifestRes, srtRes] = await Promise.all([
          fetch(MANIFEST_URL),
          fetch(SRT_URL),
        ]);
        if (!manifestRes.ok) {
          throw new Error('Failed to load scenes manifest');
        }
        const manifest = (await manifestRes.json()) as SceneManifest;
        const srtText = srtRes.ok ? await srtRes.text() : '';
        const srtCues = parseSrt(srtText);

        let detectedDuration =
          manifest.audioTrack?.durationSec ?? manifest.audioDurationSec ?? 86.17;
        if (!isRenderMode) {
          detectedDuration = await audio.preload();
        }

        if (document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }

        await director.loadAssets();

        if (cancelled) return;

        const resolved = resolveTimeline(manifest, srtCues, detectedDuration);
        timelineRef.current = resolved;
        audio.configureFromManifest(
          resolved.shots,
          manifest.audioTrack ?? manifest.audioMix,
          resolved.totalDurationSec,
        );
        setTimeline(resolved);

        await director.warmupShaders();

        if (cancelled) return;

        // Render initial frame at t = 0
        const initState = computeActiveShotState(resolved, 0);
        director.applyState(initState);
        setShotState(initState);

        window.setAnimationTime = (sec: number) => {
          playStateRef.current.playing = false;
          setIsPlaying(false);
          renderAtTime(sec);
        };
        window.sceneReady = true;
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Unable to initialize 3D scene',
          );
        }
      }
    }

    init();

    return () => {
      cancelled = true;
      window.sceneReady = false;
      delete window.setAnimationTime;
      audio.dispose();
      director.dispose();
      directorRef.current = null;
      audioRef.current = null;
    };
  }, [isRenderMode, renderAtTime]);

  // Continuous playback loop when playing (paused automatically in renderMode)
  useEffect(() => {
    if (!isPlaying) return;
    let rafId = 0;
    let timerId = 0;

    playStateRef.current.lastFrameMs = performance.now();

    const step = () => {
      const tl = timelineRef.current;
      const director = directorRef.current;
      const audio = audioRef.current;
      if (!tl || !director || !playStateRef.current.playing) return;

      // Sample-accurate clock locked directly to Web Audio hardware time when active
      let nextTime = audio ? audio.getPlaybackTime() : playStateRef.current.currentTime;
      if (!audio) {
        const now = performance.now();
        const dt = Math.min(0.1, (now - playStateRef.current.lastFrameMs) / 1000);
        playStateRef.current.lastFrameMs = now;
        nextTime += dt;
      }

      if (nextTime >= tl.totalDurationSec) {
        if (playStateRef.current.exporting) {
          playStateRef.current.playing = false;
          setIsPlaying(false);
          mediaRecorderRef.current?.stop();
          return;
        }
        nextTime = 0;
        audio?.startAt(0);
      }

      playStateRef.current.currentTime = nextTime;
      audio?.scheduleUpcoming(nextTime);

      const state = computeActiveShotState(tl, nextTime);
      director.applyState(state);
      setShotState(state);

      if (playStateRef.current.exporting) {
        setExportProgress(nextTime / tl.totalDurationSec);
      }

      if (director.isSoftwareGl) {
        timerId = window.setTimeout(() => {
          rafId = requestAnimationFrame(step);
        }, 32);
      } else {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
    };
  }, [isPlaying]);

  const handleTogglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (playStateRef.current.playing) {
      playStateRef.current.playing = false;
      setIsPlaying(false);
      audio?.pause();
    } else {
      await audio?.startAt(playStateRef.current.currentTime);
      playStateRef.current.playing = true;
      setIsPlaying(true);
    }
  }, []);

  const handleRestart = useCallback(async () => {
    const audio = audioRef.current;
    renderAtTime(0);
    await audio?.startAt(0);
    playStateRef.current.playing = true;
    setIsPlaying(true);
  }, [renderAtTime]);

  const handleSeek = useCallback(
    async (sec: number) => {
      renderAtTime(sec);
      if (playStateRef.current.playing) {
        await audioRef.current?.startAt(sec);
      }
    },
    [renderAtTime],
  );

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const handleStartExport = useCallback(
    async (includeSubtitles = true) => {
      const webglCanvas = canvasRef.current;
      const audio = audioRef.current;
      const tl = timelineRef.current;
      if (!webglCanvas || !audio || !tl) return;

      // Pause live playback while encoding
      playStateRef.current.playing = false;
      setIsPlaying(false);
      audio.pause();

      await audio.preload();
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const baseName = includeSubtitles
        ? 'dairy_farm_with_subs'
        : 'dairy_farm_no_subs';

      const triggerDownload = (blob: Blob, filename: string) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      };

      // Primary path: True deterministic H.264/AAC .mp4 via WebCodecs + mp4-muxer
      if (await canUseWebCodecsMp4(1080, 1920, 30)) {
        const abort = new AbortController();
        exportAbortRef.current = abort;
        playStateRef.current.exporting = true;
        setIsExporting(true);
        setExportProgress(0);
        setExportPhase('Mixing audio...');
        setLoadError(null);

        try {
          const mp4Blob = await exportVideoToMp4({
            webglCanvas,
            audio,
            timeline: tl,
            includeSubtitles,
            renderFrameAt: renderAtTime,
            onProgress: (p, phase) => {
              setExportProgress(p);
              setExportPhase(phase);
            },
            signal: abort.signal,
            width: 1080,
            height: 1920,
            fps: 30,
          });
          if (mp4Blob && !abort.signal.aborted) {
            triggerDownload(mp4Blob, `${baseName}.mp4`);
          }
          return;
        } catch {
          // If WebCodecs fails on this browser/GPU, fall through to MediaRecorder
          if (abort.signal.aborted) return;
        } finally {
          exportAbortRef.current = null;
          playStateRef.current.exporting = false;
          setIsExporting(false);
          setExportProgress(0);
          setExportPhase('Rendering MP4...');
        }
      }

      // Fallback path: MediaRecorder (prefer native video/mp4 if supported, else webm)
      const recCanvas = document.createElement('canvas');
      recCanvas.width = 1080;
      recCanvas.height = 1920;
      const ctx2d = recCanvas.getContext('2d')!;

      let drawActive = true;
      const drawComposite = () => {
        if (!drawActive) return;
        ctx2d.drawImage(webglCanvas, 0, 0, 1080, 1920);
        if (includeSubtitles) {
          const st = computeActiveShotState(tl, playStateRef.current.currentTime);
          const caption = st.activeSrtCue?.text || st.shot.voiceover;
          if (caption) {
            drawBanglaCaptionOnCanvas(ctx2d, caption, st.srtProgress, 1080, 1920);
          }
        }
        requestAnimationFrame(drawComposite);
      };
      requestAnimationFrame(drawComposite);

      const videoStream = recCanvas.captureStream(30);
      const audioStream = audio.getMediaStream();
      const combinedTracks = [
        ...videoStream.getVideoTracks(),
        ...(audioStream ? audioStream.getAudioTracks() : []),
      ];
      const combinedStream = new MediaStream(combinedTracks);

      const mimeCandidates = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/mp4;codecs=avc1,mp4a.40.2',
        'video/mp4',
        'video/webm;codecs=vp9,opus',
        'video/webm',
      ];
      const mimeType =
        mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) ??
        'video/webm';
      const ext = mimeType.startsWith('video/mp4') ? 'mp4' : 'webm';

      const recorder = new MediaRecorder(combinedStream, {
        mimeType,
        videoBitsPerSecond: 8_000_000,
      });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        drawActive = false;
        playStateRef.current.exporting = false;
        setIsExporting(false);
        setExportProgress(0);
        setExportPhase('Rendering MP4...');
        audio.pause();
        if (chunks.length > 0) {
          const blob = new Blob(chunks, { type: mimeType });
          triggerDownload(blob, `${baseName}.${ext}`);
        }
      };

      mediaRecorderRef.current = recorder;
      playStateRef.current.exporting = true;
      setIsExporting(true);
      setExportProgress(0);
      setExportPhase(ext === 'mp4' ? 'Recording MP4...' : 'Recording Video...');
      renderAtTime(0);
      await audio.startAt(0);
      recorder.start(250);
      playStateRef.current.playing = true;
      setIsPlaying(true);
    },
    [renderAtTime],
  );

  const handleStopExport = useCallback(() => {
    if (exportAbortRef.current) {
      exportAbortRef.current.abort();
      exportAbortRef.current = null;
    }
    playStateRef.current.playing = false;
    setIsPlaying(false);
    mediaRecorderRef.current?.stop();
  }, []);

  if (isRenderMode) {
    return (
      <div className="relative h-screen w-screen overflow-hidden bg-black">
        <canvas
          ref={canvasRef}
          width={1080}
          height={1920}
          className="block h-full w-full"
        />
        {shotState && (
          <BanglaCaptionOverlay
            cue={shotState.activeSrtCue}
            fallbackText={shotState.shot.voiceover}
            srtProgress={shotState.srtProgress}
            shotId={shotState.shot.id}
            visible={!hideSubsParam}
          />
        )}
      </div>
    );
  }

  const formattedDur = (() => {
    const s = Math.round(timeline?.totalDurationSec ?? 99);
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  })();

  return (
    <div className="relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-[#0F1419]">
      {/* Minimal Single-Line Header */}
      <header className="pointer-events-none absolute top-4 left-6 z-20 flex items-center gap-3">
        <span className="font-display text-sm font-semibold tracking-tight text-white">
          Dairy Farm (2 → 15 Cows)
        </span>
        <span className="text-xs text-[#8D99A6]">·</span>
        <span className="text-xs text-[#8D99A6]">
          9:16 3D Flat Vector Short
        </span>
      </header>

      {/* Unobstructed 9:16 Stage Frame */}
      <main className="relative flex h-full w-full items-center justify-center p-4 pb-24">
        <div className="relative aspect-[9/16] h-[min(86vh,900px)] max-w-full overflow-hidden rounded-2xl border border-white/12 bg-[#161D24] shadow-2xl">
          <canvas
            ref={canvasRef}
            width={1080}
            height={1920}
            onClick={handleTogglePlay}
            className="block h-full w-full cursor-pointer"
          />

          {shotState && (
            <BanglaCaptionOverlay
              cue={shotState.activeSrtCue}
              fallbackText={shotState.shot.voiceover}
              srtProgress={shotState.srtProgress}
              shotId={shotState.shot.id}
              visible={showSubtitles}
            />
          )}

          {/* Subtle Start Overlay before first play */}
          {!isPlaying &&
            shotState &&
            shotState.globalTime < 0.05 &&
            !isExporting && (
              <button
                type="button"
                onClick={handleTogglePlay}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0F1419]/35 transition-opacity hover:bg-[#0F1419]/25"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E07A3F] text-[#0F1419] shadow-xl">
                  <svg
                    viewBox="0 0 24 24"
                    className="ml-1 h-7 w-7 fill-current"
                    aria-hidden="true"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span className="mt-3 rounded-lg bg-[#0F1419]/90 px-3.5 py-1.5 font-bangla text-sm font-semibold text-white">
                  প্লে করুন · {formattedDur}
                </span>
              </button>
            )}

          {loadError && (
            <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0F1419]/90 p-6 text-center text-sm text-[#D94E41]">
              {loadError}
            </div>
          )}
        </div>
      </main>

      {/* Collapsible Bottom Control Dock */}
      {timeline && (
        <ControlDock
          isPlaying={isPlaying}
          isMuted={isMuted}
          showSubtitles={showSubtitles}
          isExporting={isExporting}
          exportProgress={exportProgress}
          exportPhase={exportPhase}
          collapsed={dockCollapsed}
          currentTime={shotState?.globalTime ?? 0}
          totalDuration={timeline.totalDurationSec}
          shots={timeline.shots}
          activeShotIndex={shotState?.shotIndex ?? 0}
          onTogglePlay={handleTogglePlay}
          onRestart={handleRestart}
          onToggleMute={handleToggleMute}
          onToggleSubtitles={() => setShowSubtitles((s) => !s)}
          onSeek={handleSeek}
          onToggleCollapse={() => setDockCollapsed((c) => !c)}
          onStartExport={handleStartExport}
          onStopExport={handleStopExport}
        />
      )}
    </div>
  );
}
