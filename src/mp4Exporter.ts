import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type { VideoAudioEngine } from './audioEngine';
import { computeActiveShotState } from './timelineResolver';
import type { ResolvedTimeline } from './types/manifest';

export interface Mp4ExportOptions {
  webglCanvas: HTMLCanvasElement;
  audio: VideoAudioEngine;
  timeline: ResolvedTimeline;
  includeSubtitles: boolean;
  renderFrameAt: (sec: number) => void;
  onProgress: (progress: number, phase: string) => void;
  signal: AbortSignal;
  width?: number;
  height?: number;
  fps?: number;
}

export function drawBanglaCaptionOnCanvas(
  ctx2d: CanvasRenderingContext2D,
  caption: string,
  srtProgress: number,
  width = 1080,
  height = 1920,
) {
  if (!caption) return;
  ctx2d.save();
  ctx2d.font = '700 44px "Hind Siliguri", "Noto Sans Bengali", sans-serif';
  ctx2d.textAlign = 'center';
  ctx2d.textBaseline = 'middle';
  const maxWidth = 920;
  const words = caption.split(/\s+/).filter(Boolean);
  const activeWordIdx = Math.min(
    words.length - 1,
    Math.floor(srtProgress * words.length),
  );
  const lines: { word: string; active: boolean }[][] = [];
  let curLine: { word: string; active: boolean }[] = [];
  let curStr = '';
  words.forEach((w, idx) => {
    const test = curStr ? `${curStr} ${w}` : w;
    if (ctx2d.measureText(test).width > maxWidth && curLine.length) {
      lines.push(curLine);
      curLine = [{ word: w, active: idx <= activeWordIdx }];
      curStr = w;
    } else {
      curLine.push({ word: w, active: idx <= activeWordIdx });
      curStr = test;
    }
  });
  if (curLine.length) lines.push(curLine);

  const boxH = lines.length * 58 + 36;
  const boxY = height * 0.84 - boxH / 2;
  ctx2d.fillStyle = 'rgba(15, 20, 25, 0.88)';
  ctx2d.beginPath();
  ctx2d.roundRect(70, boxY, width - 140, boxH, 24);
  ctx2d.fill();

  ctx2d.textAlign = 'left';
  lines.forEach((lineWords, lineIdx) => {
    const fullStr = lineWords.map((lw) => lw.word).join(' ');
    let xCursor = width / 2 - ctx2d.measureText(fullStr).width / 2;
    const yPos = boxY + 46 + lineIdx * 58;
    lineWords.forEach((lw, wIdx) => {
      ctx2d.fillStyle = lw.active ? '#F2C94C' : '#F4F6F8';
      ctx2d.fillText(lw.word, xCursor, yPos);
      const token = wIdx < lineWords.length - 1 ? `${lw.word} ` : lw.word;
      xCursor += ctx2d.measureText(token).width;
    });
  });
  ctx2d.restore();
}

async function pickSupportedVideoCodec(
  width: number,
  height: number,
  fps: number,
): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }
  const candidates = ['avc1.420028', 'avc1.4d002a', 'avc1.64002a', 'avc1.42001f'];
  for (const codec of candidates) {
    try {
      const res = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate: 6_500_000,
        framerate: fps,
      });
      if (res.supported) return codec;
    } catch {
      // try next candidate
    }
  }
  return null;
}

async function pickSupportedAudioCodec(): Promise<{
  webCodec: string;
  muxCodec: 'aac' | 'opus';
  sampleRate: number;
  bitrate: number;
} | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }
  const configs: {
    webCodec: string;
    muxCodec: 'aac' | 'opus';
    sampleRate: number;
    bitrate: number;
  }[] = [
    { webCodec: 'mp4a.40.2', muxCodec: 'aac', sampleRate: 48000, bitrate: 128_000 },
    { webCodec: 'opus', muxCodec: 'opus', sampleRate: 48000, bitrate: 128_000 },
  ];
  for (const cfg of configs) {
    try {
      const res = await AudioEncoder.isConfigSupported({
        codec: cfg.webCodec,
        numberOfChannels: 2,
        sampleRate: cfg.sampleRate,
        bitrate: cfg.bitrate,
      });
      if (res.supported) return cfg;
    } catch {
      // try next candidate
    }
  }
  return null;
}

export async function canUseWebCodecsMp4(
  width = 1080,
  height = 1920,
  fps = 30,
): Promise<boolean> {
  const vCodec = await pickSupportedVideoCodec(width, height, fps);
  return Boolean(vCodec);
}

/**
 * Deterministic client-side H.264/AAC MP4 exporter using WebCodecs + mp4-muxer.
 * Returns a downloadable Blob ('video/mp4') or null if cancelled.
 */
export async function exportVideoToMp4(
  opts: Mp4ExportOptions,
): Promise<Blob | null> {
  const width = opts.width ?? 1080;
  const height = opts.height ?? 1920;
  const fps = opts.fps ?? 30;
  const totalDurationSec = opts.timeline.totalDurationSec;
  const totalFrames = Math.ceil(totalDurationSec * fps);

  const videoCodec = await pickSupportedVideoCodec(width, height, fps);
  if (!videoCodec) {
    throw new Error('WebCodecs H.264 unavailable in this browser');
  }

  const audioCfg = await pickSupportedAudioCodec();

  opts.onProgress(0.02, 'Mixing audio...');
  let mixedAudio: AudioBuffer | null = null;
  if (audioCfg) {
    mixedAudio = await opts.audio.renderOfflineMix(
      totalDurationSec,
      audioCfg.sampleRate,
    );
  }
  if (opts.signal.aborted) return null;

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: {
      codec: 'avc',
      width,
      height,
    },
    ...(audioCfg && mixedAudio
      ? {
          audio: {
            codec: audioCfg.muxCodec,
            numberOfChannels: 2,
            sampleRate: audioCfg.sampleRate,
          },
        }
      : {}),
    fastStart: 'in-memory',
  });

  let encoderError: Error | null = null;

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encoderError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure({
    codec: videoCodec,
    width,
    height,
    bitrate: 6_500_000,
    framerate: fps,
    hardwareAcceleration: 'prefer-hardware',
  });

  let audioEncoder: AudioEncoder | null = null;
  if (audioCfg && mixedAudio) {
    audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });
    audioEncoder.configure({
      codec: audioCfg.webCodec,
      numberOfChannels: 2,
      sampleRate: audioCfg.sampleRate,
      bitrate: audioCfg.bitrate,
    });

    // Encode full offline audio buffer in 1024-sample stereo frames
    const left = mixedAudio.getChannelData(0);
    const right =
      mixedAudio.numberOfChannels > 1 ? mixedAudio.getChannelData(1) : left;
    const chunkSamples = 1024;
    const totalSamples = mixedAudio.length;

    opts.onProgress(0.06, 'Encoding audio...');
    for (let offset = 0; offset < totalSamples; offset += chunkSamples) {
      if (opts.signal.aborted) {
        videoEncoder.close();
        audioEncoder.close();
        return null;
      }
      if (encoderError) throw encoderError;
      const frames = Math.min(chunkSamples, totalSamples - offset);
      const planar = new Float32Array(frames * 2);
      planar.set(left.subarray(offset, offset + frames), 0);
      planar.set(right.subarray(offset, offset + frames), frames);
      const audioData = new AudioData({
        format: 'f32-planar',
        sampleRate: audioCfg.sampleRate,
        numberOfFrames: frames,
        numberOfChannels: 2,
        timestamp: Math.round((offset / audioCfg.sampleRate) * 1_000_000),
        data: planar,
      });
      audioEncoder.encode(audioData);
      audioData.close();
    }
    await audioEncoder.flush();
    audioEncoder.close();
  }

  // Composite 1080x1920 WebGL + optional Bangla subtitles offscreen canvas
  const recCanvas = document.createElement('canvas');
  recCanvas.width = width;
  recCanvas.height = height;
  const ctx2d = recCanvas.getContext('2d')!;

  const frameDurationUs = Math.round(1_000_000 / fps);

  for (let frameIdx = 0; frameIdx < totalFrames; frameIdx++) {
    if (opts.signal.aborted) {
      videoEncoder.close();
      return null;
    }
    if (encoderError) {
      videoEncoder.close();
      throw encoderError;
    }

    const sec = frameIdx / fps;
    opts.renderFrameAt(sec);
    ctx2d.drawImage(opts.webglCanvas, 0, 0, width, height);

    if (opts.includeSubtitles) {
      const st = computeActiveShotState(opts.timeline, sec);
      const caption = st.activeSrtCue?.text || st.shot.voiceover;
      if (caption) {
        drawBanglaCaptionOnCanvas(
          ctx2d,
          caption,
          st.srtProgress,
          width,
          height,
        );
      }
    }

    const vFrame = new VideoFrame(recCanvas, {
      timestamp: frameIdx * frameDurationUs,
      duration: frameDurationUs,
    });
    videoEncoder.encode(vFrame, { keyFrame: frameIdx % (fps * 2) === 0 });
    vFrame.close();

    // Keep encoder queue bounded so memory stays low on long videos
    while (videoEncoder.encodeQueueSize > 8) {
      await new Promise((r) => setTimeout(r, 8));
      if (opts.signal.aborted) {
        videoEncoder.close();
        return null;
      }
    }

    if (frameIdx % 4 === 0 || frameIdx === totalFrames - 1) {
      const pct = 0.08 + ((frameIdx + 1) / totalFrames) * 0.9;
      opts.onProgress(pct, 'Rendering MP4...');
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  opts.onProgress(0.99, 'Finalizing MP4...');
  await videoEncoder.flush();
  videoEncoder.close();
  muxer.finalize();

  return new Blob([target.buffer], { type: 'video/mp4' });
}
