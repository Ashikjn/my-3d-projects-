import type { AudioMixConfig, ResolvedShot, SfxCue } from './types/manifest';

export const VOICEOVER_URL = '/assets/aistudio/COW_FARMING_e4bd4ba1.wav';
export const BGM_URL =
  '/assets/aistudio/Sneaky_comedy_suspense_to_dramatic_climax_BGM_bf87e435.mp3';

export interface TimedSfxCue extends SfxCue {
  maxDurationSec?: number;
}

const CUE_TO_FILE: Record<
  string,
  { file: string; maxDurationSec?: number; playbackRate?: number }
> = {
  // Newly uploaded Dairy Farm SFX assets
  'cow_moo_gentle.mp3': {
    file: '/assets/aistudio/Gentle_cow_moo_farm_ambience_sound_f85f4937.mp3',
    maxDurationSec: 2.2,
  },
  'milk_pour_bucket.mp3': {
    file: '/assets/aistudio/Milk_a_cow_12e594a1.mp3',
    maxDurationSec: 3.0,
  },
  'grass_chop_rustle.mp3': {
    file: '/assets/aistudio/Grass_cutting_5c6ed48f.mp3',
    maxDurationSec: 3.2,
  },
  'gas_stove_flame_whoosh.mp3': {
    file: '/assets/aistudio/Gas_stove_ignition_blue_flame_whoosh_d6a2440a.mp3',
    maxDurationSec: 3.2,
  },
  'calf_cute_moo.mp3': {
    file: '/assets/aistudio/Gentle_cow_moo_farm_ambience_sound_f85f4937.mp3',
    maxDurationSec: 1.6,
    playbackRate: 1.38,
  },
  // Existing workspace SFX fallbacks for remaining dairy farm cues
  'clean_water_splash.mp3': {
    file: '/assets/aistudio/Big_water_splash_river_sound_6d6b9a8f.mp3',
    maxDurationSec: 1.9,
  },
  'drum_lid_clamp.mp3': {
    file: '/assets/aistudio/Big_button_press_click_sound_5a7c47db.mp3',
    maxDurationSec: 1.1,
  },
  'medical_shield_chime.mp3': {
    file: '/assets/aistudio/Ding_bell_sound_d9fef898.mp3',
    maxDurationSec: 1.5,
  },
  'wooden_gate_latch.mp3': {
    file: '/assets/aistudio/Wooden_door_slam_shut_sound_dcf1cf36.mp3',
    maxDurationSec: 1.0,
  },
  'coins_cash_register.mp3': {
    file: '/assets/aistudio/Ding_bell_sound_d9fef898.mp3',
    maxDurationSec: 1.3,
    playbackRate: 1.25,
  },
  'uplifting_finale_swell.mp3': {
    file: '/assets/aistudio/Ding_bell_sound_d9fef898.mp3',
    maxDurationSec: 2.0,
  },
  'breeze_fan_whir.mp3': {
    file: '/assets/aistudio/Water_flowing_in_drain_sewer_sound_39ff4cd0.mp3',
    maxDurationSec: 2.0,
  },
};

const ALL_SFX_URLS = Array.from(
  new Set(Object.values(CUE_TO_FILE).map((m) => m.file)),
);

/**
 * Generates dynamic SFX cues locked directly to each resolved shot's startSec + durationSec,
 * supporting both array-style dairy farm sfx (`[{ cue, atSec, volume }]`) and legacy object sfx.
 */
export function buildSfxSchedule(
  shots: ResolvedShot[],
  mix?: AudioMixConfig,
  totalDurationSec = 86.17,
): TimedSfxCue[] {
  const sfxMaster = mix?.sfxMaxGain ?? mix?.sfxMasterGain ?? 0.45;
  const manifestDuration = mix?.durationSec ?? 86.4;
  const timeScale =
    manifestDuration > 1 ? totalDurationSec / manifestDuration : 1;
  const cues: TimedSfxCue[] = [];

  for (const shot of shots) {
    const start = shot.resolvedStartSec;
    const dur = shot.durationSec;

    const list = Array.isArray(shot.sfx)
      ? shot.sfx
      : shot.sfx
        ? [shot.sfx]
        : [];

    list.forEach((entry, idx) => {
      const mapping = CUE_TO_FILE[entry.cue];
      if (!mapping) return;

      const timeSec =
        typeof entry.atSec === 'number'
          ? entry.atSec * timeScale
          : start + (entry.atLocalProgress ?? 0.2) * dur;

      const rawVol = entry.volume ?? entry.gain ?? 0.45;
      const vol = Math.min(1, rawVol * (sfxMaster / 0.45));

      cues.push({
        id: `${shot.id}_sfx_${idx}_${entry.cue}`,
        timeSec: Math.max(0, Math.min(totalDurationSec - 0.1, timeSec)),
        file: mapping.file,
        volume: entry.cue === 'breeze_fan_whir.mp3' ? vol * 0.35 : vol,
        shotId: shot.id,
        maxDurationSec: mapping.maxDurationSec,
        playbackRate: mapping.playbackRate,
      });
    });

    // Extra lively cow moo ambience at the big 15-cow commercial farm reveal
    if (shot.id === 'shot_6') {
      cues.push({
        id: 'shot_6_happy_moo',
        timeSec: start + 0.35 * dur,
        file: '/assets/aistudio/Gentle_cow_moo_farm_ambience_sound_f85f4937.mp3',
        volume: Math.min(0.45, 0.36 * (sfxMaster / 0.45)),
        shotId: shot.id,
        maxDurationSec: 2.0,
      });
    }
  }

  return cues.sort((a, b) => a.timeSec - b.timeSec);
}

export class VideoAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private mediaDest: MediaStreamAudioDestinationNode | null = null;

  private voiceBuffer: AudioBuffer | null = null;
  private bgmBuffer: AudioBuffer | null = null;
  private sfxBuffers = new Map<string, AudioBuffer>();

  private voiceSource: AudioBufferSourceNode | null = null;
  private bgmSource: AudioBufferSourceNode | null = null;
  private activeSfxNodes = new Set<AudioBufferSourceNode>();

  private isPlaying = false;
  private muted = false;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;

  private anchorCtxTime = 0;
  private anchorMediaSec = 0;
  private scheduledCues = new Set<string>();

  private cues: TimedSfxCue[] = [];
  private audioMix: AudioMixConfig = {
    durationSec: 86.4,
    voiceoverGain: 1.0,
    bgmGain: 0.065,
    bgmDuckDuringVO: 0.065,
    sfxMaxGain: 0.45,
    sfxMasterGain: 0.45,
  };

  public voiceDurationSec = 86.17;

  public configureFromManifest(
    shots: ResolvedShot[],
    mix?: AudioMixConfig,
    totalDurationSec?: number,
  ) {
    if (mix) {
      this.audioMix = {
        ...this.audioMix,
        ...mix,
        bgmDuckDuringVO: mix.bgmDuckDuringVO ?? mix.bgmGain ?? 0.065,
      };
    }
    this.cues = buildSfxSchedule(
      shots,
      this.audioMix,
      totalDurationSec ?? this.voiceDurationSec,
    );
  }

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);
      this.mediaDest = this.ctx.createMediaStreamDestination();
      this.masterGain.connect(this.mediaDest);
    }
    return this.ctx;
  }

  public async preload(): Promise<number> {
    if (this.loaded) return this.voiceDurationSec;
    if (this.loadingPromise) {
      await this.loadingPromise;
      return this.voiceDurationSec;
    }

    this.loadingPromise = (async () => {
      const ctx = this.ensureContext();
      const fetchDecode = async (url: string): Promise<AudioBuffer | null> => {
        try {
          const res = await fetch(url);
          if (!res.ok) return null;
          const arr = await res.arrayBuffer();
          return await ctx.decodeAudioData(arr);
        } catch {
          return null;
        }
      };

      const [voice, bgm, ...sfxDecoded] = await Promise.all([
        fetchDecode(VOICEOVER_URL),
        fetchDecode(BGM_URL),
        ...ALL_SFX_URLS.map((u) => fetchDecode(u)),
      ]);

      this.voiceBuffer = voice;
      if (voice) {
        this.voiceDurationSec = voice.duration;
      }
      this.bgmBuffer = bgm;
      ALL_SFX_URLS.forEach((url, i) => {
        const buf = sfxDecoded[i];
        if (buf) this.sfxBuffers.set(url, buf);
      });
      this.loaded = true;
    })();

    await this.loadingPromise;
    return this.voiceDurationSec;
  }

  public getMediaStream(): MediaStream | null {
    this.ensureContext();
    return this.mediaDest?.stream ?? null;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(muted ? 0 : 1, this.ctx.currentTime);
    }
  }

  public getPlaybackTime(): number {
    if (!this.isPlaying || !this.ctx) return this.anchorMediaSec;
    return Math.max(
      0,
      this.anchorMediaSec + (this.ctx.currentTime - this.anchorCtxTime),
    );
  }

  public async startAt(offsetSec: number) {
    this.anchorMediaSec = Math.max(0, offsetSec);
    if (!this.loaded) {
      await this.preload();
    }
    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    this.stopSources();
    this.isPlaying = true;
    this.scheduledCues.clear();

    const startCtxTime = ctx.currentTime + 0.03;
    this.anchorCtxTime = startCtxTime;
    this.anchorMediaSec = Math.max(0, offsetSec);

    if (this.voiceBuffer && offsetSec < this.voiceBuffer.duration) {
      const vSrc = ctx.createBufferSource();
      vSrc.buffer = this.voiceBuffer;
      const vGain = ctx.createGain();
      vGain.gain.value = this.audioMix.voiceoverGain;
      vSrc.connect(vGain);
      vGain.connect(this.masterGain!);
      vSrc.start(startCtxTime, Math.max(0, offsetSec));
      this.voiceSource = vSrc;
    }

    if (this.bgmBuffer) {
      const bSrc = ctx.createBufferSource();
      bSrc.buffer = this.bgmBuffer;
      bSrc.loop = true;
      const bGain = ctx.createGain();
      bGain.gain.value = this.audioMix.bgmDuckDuringVO ?? this.audioMix.bgmGain;
      bSrc.connect(bGain);
      bGain.connect(this.masterGain!);
      bSrc.start(startCtxTime, Math.max(0, offsetSec) % this.bgmBuffer.duration);
      this.bgmSource = bSrc;
    }

    for (const cue of this.cues) {
      if (cue.timeSec < offsetSec - 0.08) {
        this.scheduledCues.add(cue.id);
      }
    }
    this.scheduleUpcoming(offsetSec);
  }

  public scheduleUpcoming(currentMediaSec: number) {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const lookaheadWindow = 0.4;

    for (const cue of this.cues) {
      if (this.scheduledCues.has(cue.id)) continue;
      if (
        cue.timeSec >= currentMediaSec - 0.06 &&
        cue.timeSec <= currentMediaSec + lookaheadWindow
      ) {
        this.scheduledCues.add(cue.id);
        const exactWhen = Math.max(
          this.ctx.currentTime,
          this.anchorCtxTime + (cue.timeSec - this.anchorMediaSec),
        );
        this.playSfxAt(cue, exactWhen);
      }
    }
  }

  private playSfxAt(cue: TimedSfxCue, whenCtxTime: number) {
    if (!this.ctx || !this.masterGain) return;
    const buf = this.sfxBuffers.get(cue.file);
    if (!buf) return;

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    if (cue.playbackRate) {
      src.playbackRate.value = cue.playbackRate;
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(cue.volume, whenCtxTime);

    const dur = Math.min(buf.duration, cue.maxDurationSec ?? buf.duration);
    if (dur < buf.duration && dur > 0.25) {
      gain.gain.setValueAtTime(cue.volume, whenCtxTime + dur - 0.22);
      gain.gain.linearRampToValueAtTime(0.0001, whenCtxTime + dur);
    }

    src.connect(gain);
    gain.connect(this.masterGain);
    src.onended = () => {
      this.activeSfxNodes.delete(src);
    };
    this.activeSfxNodes.add(src);
    src.start(whenCtxTime, 0, dur);
  }

  public pause() {
    this.anchorMediaSec = this.getPlaybackTime();
    this.isPlaying = false;
    this.stopSources();
  }

  private stopSources() {
    if (this.voiceSource) {
      try {
        this.voiceSource.stop();
      } catch {
        // already stopped
      }
      this.voiceSource = null;
    }
    if (this.bgmSource) {
      try {
        this.bgmSource.stop();
      } catch {
        // already stopped
      }
      this.bgmSource = null;
    }
    for (const node of this.activeSfxNodes) {
      try {
        node.stop();
      } catch {
        // already stopped
      }
    }
    this.activeSfxNodes.clear();
  }

  /**
   * Renders full voiceover + ducked BGM + all beat-synced SFX cues offline
   * into a stereo 48kHz AudioBuffer for sample-accurate MP4 AAC encoding.
   */
  public async renderOfflineMix(
    totalDurationSec: number,
    sampleRate = 48000,
  ): Promise<AudioBuffer> {
    if (!this.loaded) {
      await this.preload();
    }
    const frameCount = Math.max(1, Math.ceil(totalDurationSec * sampleRate));
    const offline = new OfflineAudioContext(2, frameCount, sampleRate);

    const master = offline.createGain();
    master.gain.value = 1;
    master.connect(offline.destination);

    if (this.voiceBuffer) {
      const vSrc = offline.createBufferSource();
      vSrc.buffer = this.voiceBuffer;
      const vGain = offline.createGain();
      vGain.gain.value = this.audioMix.voiceoverGain;
      vSrc.connect(vGain);
      vGain.connect(master);
      vSrc.start(0, 0, Math.min(this.voiceBuffer.duration, totalDurationSec));
    }

    if (this.bgmBuffer) {
      const bSrc = offline.createBufferSource();
      bSrc.buffer = this.bgmBuffer;
      bSrc.loop = true;
      const bGain = offline.createGain();
      bGain.gain.value = this.audioMix.bgmDuckDuringVO ?? this.audioMix.bgmGain;
      bSrc.connect(bGain);
      bGain.connect(master);
      bSrc.start(0, 0, totalDurationSec);
    }

    for (const cue of this.cues) {
      if (cue.timeSec >= totalDurationSec) continue;
      const buf = this.sfxBuffers.get(cue.file);
      if (!buf) continue;
      const src = offline.createBufferSource();
      src.buffer = buf;
      if (cue.playbackRate) {
        src.playbackRate.value = cue.playbackRate;
      }
      const gain = offline.createGain();
      const startAt = Math.max(0, cue.timeSec);
      const maxDur = Math.min(
        buf.duration,
        cue.maxDurationSec ?? buf.duration,
        totalDurationSec - startAt,
      );
      if (maxDur <= 0.02) continue;
      gain.gain.setValueAtTime(cue.volume, startAt);
      if (maxDur < buf.duration && maxDur > 0.25) {
        gain.gain.setValueAtTime(cue.volume, startAt + maxDur - 0.22);
        gain.gain.linearRampToValueAtTime(0.0001, startAt + maxDur);
      }
      src.connect(gain);
      gain.connect(master);
      src.start(startAt, 0, maxDur);
    }

    return await offline.startRendering();
  }

  public dispose() {
    this.pause();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
