import type {
  ActiveShotState,
  ResolvedShot,
  ResolvedTimeline,
  SceneManifest,
  SrtCue,
} from './types/manifest';

export const BASE_CAMERA_FOV = 42;

function parseSrtTimestamp(raw: string): number {
  const match = raw.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!match) return 0;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const s = Number(match[3]);
  const ms = Number(match[4].padEnd(3, '0').slice(0, 3));
  return h * 3600 + m * 60 + s + ms / 1000;
}

export function parseSrt(srtText: string): SrtCue[] {
  if (!srtText || !srtText.trim()) return [];
  const blocks = srtText.replace(/\r\n/g, '\n').trim().split(/\n\s*\n/);
  const cues: SrtCue[] = [];

  for (const block of blocks) {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) continue;

    let timeLineIdx = 0;
    let cueIndex = cues.length + 1;
    if (/^\d+$/.test(lines[0])) {
      cueIndex = Number(lines[0]);
      timeLineIdx = 1;
    }

    const timeLine = lines[timeLineIdx];
    if (!timeLine || !timeLine.includes('-->')) continue;
    const [startRaw, endRaw] = timeLine.split('-->');
    const startSec = parseSrtTimestamp(startRaw);
    const endSec = parseSrtTimestamp(endRaw);
    const text = lines.slice(timeLineIdx + 1).join(' ').trim();
    if (text) {
      cues.push({ index: cueIndex, startSec, endSec, text });
    }
  }
  return cues;
}

export function estimateBanglaDuration(shots: SceneManifest['shots']): number {
  const totalWords = shots.reduce((acc, s) => {
    const words = s.voiceover.trim().split(/\s+/).filter(Boolean).length;
    return acc + words;
  }, 0);
  return Math.max(10, totalWords / 2.4);
}

/** Easing functions tuned for crisp, snappy, fast-paced explainer camera choreography */
export const EASINGS: Record<string, (t: number) => number> = {
  easeOutExpo: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  easeInOutExpo: (t) =>
    t <= 0
      ? 0
      : t >= 1
        ? 1
        : t < 0.5
          ? Math.pow(2, 20 * t - 10) / 2
          : (2 - Math.pow(2, -20 * t + 10)) / 2,
  easeOutQuart: (t) => 1 - Math.pow(1 - t, 4),
  easeOutCubic: (t) => 1 - Math.pow(1 - t, 3),
  easeInOutCubic: (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  easeInOutQuad: (t) =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  smoothstep: (t) => t * t * (3 - 2 * t),
  /** Burst into framing quickly (first 32%), then glide smoothly through hold */
  burstSettleDrift: (t) => {
    if (t < 0.32) {
      const p = t / 0.32;
      return 0.68 * (1 - Math.pow(1 - p, 3.6));
    }
    const p = (t - 0.32) / 0.68;
    return 0.68 + 0.32 * (p * (1.25 - 0.25 * p));
  },
};

export function resolveTimeline(
  manifest: SceneManifest,
  srtCues: SrtCue[],
  detectedAudioDuration?: number,
): ResolvedTimeline {
  const maxSrtEnd = srtCues.length > 0 ? srtCues[srtCues.length - 1].endSec : 0;
  const manifestDur =
    manifest.audioTrack?.durationSec ?? manifest.audioDurationSec;
  const totalDurationSec =
    detectedAudioDuration && detectedAudioDuration > 5
      ? detectedAudioDuration
      : manifestDur || maxSrtEnd || estimateBanglaDuration(manifest.shots);

  // Proportionally align SRT cues if actual WAV length differs slightly from SRT span
  const srtScale =
    maxSrtEnd > 5 && Math.abs(maxSrtEnd - totalDurationSec) > 0.15
      ? totalDurationSec / maxSrtEnd
      : 1;

  const scaledSrtCues: SrtCue[] =
    srtScale === 1
      ? srtCues
      : srtCues.map((cue) => ({
          ...cue,
          startSec: cue.startSec * srtScale,
          endSec: cue.endSec * srtScale,
        }));

  const cueByIndex = new Map<number, SrtCue>();
  for (const cue of scaledSrtCues) {
    cueByIndex.set(cue.index, cue);
  }

  const rawResolved: ResolvedShot[] = manifest.shots.map((shot, idx) => {
    const indices = shot.timing.srtIndices?.length
      ? shot.timing.srtIndices
      : typeof shot.timing.srtIndex === 'number'
        ? [shot.timing.srtIndex]
        : [];

    const matchedByIndex =
      scaledSrtCues.length > 0 && indices.length
        ? indices
            .map((i) => cueByIndex.get(i))
            .filter((c): c is SrtCue => Boolean(c))
        : [];

    const matchedByKeyword =
      scaledSrtCues.length > 0 && shot.timing.srtKeywords?.length
        ? scaledSrtCues.filter((cue) =>
            shot.timing.srtKeywords!.some((kw) => cue.text.includes(kw)),
          )
        : [];

    const matched =
      matchedByIndex.length > 0 ? matchedByIndex : matchedByKeyword;

    let startSec = shot.timing.startNorm * totalDurationSec;
    let endSec = shot.timing.endNorm * totalDurationSec;

    if (matchedByIndex.length > 0) {
      startSec = matchedByIndex[0].startSec;
      endSec = matchedByIndex[matchedByIndex.length - 1].endSec;
    } else if (
      typeof shot.timing.startSec === 'number' &&
      typeof shot.timing.endSec === 'number' &&
      manifestDur
    ) {
      const scale = totalDurationSec / manifestDur;
      startSec = shot.timing.startSec * scale;
      endSec = shot.timing.endSec * scale;
    }

    if (idx === 0) startSec = 0;
    if (idx === manifest.shots.length - 1) endSec = totalDurationSec;

    return {
      ...shot,
      resolvedStartSec: startSec,
      resolvedEndSec: Math.max(startSec + 0.5, endSec),
      durationSec: Math.max(0.5, endSec - startSec),
      matchedSrtCues: matched,
    };
  });

  for (let i = 0; i < rawResolved.length - 1; i++) {
    rawResolved[i].resolvedEndSec = rawResolved[i + 1].resolvedStartSec;
    rawResolved[i].durationSec = Math.max(
      0.2,
      rawResolved[i].resolvedEndSec - rawResolved[i].resolvedStartSec,
    );
  }
  const last = rawResolved[rawResolved.length - 1];
  if (last) {
    last.resolvedEndSec = totalDurationSec;
    last.durationSec = Math.max(0.2, last.resolvedEndSec - last.resolvedStartSec);
  }

  return {
    totalDurationSec,
    shots: rawResolved,
    srtCues: scaledSrtCues,
  };
}

/**
 * Fast-paced, punchy, zero-drift Three.js camera choreographer tailored for the
 * 12 dairy farm explainer shots using Burst-Settle-Drift, Whip Pans, Arc Orbits,
 * Dolly Zooms, and Crane Dives.
 */
export function computeActiveShotState(
  timeline: ResolvedTimeline,
  seconds: number,
): ActiveShotState {
  const clampedTime = Math.max(
    0,
    Math.min(seconds, timeline.totalDurationSec - 0.0001),
  );
  let shotIndex = timeline.shots.findIndex(
    (s) =>
      clampedTime >= s.resolvedStartSec && clampedTime < s.resolvedEndSec,
  );
  if (shotIndex === -1) shotIndex = timeline.shots.length - 1;

  const shot = timeline.shots[shotIndex];
  const localTime = Math.max(0, clampedTime - shot.resolvedStartSec);
  const localProgress = Math.min(1, Math.max(0, localTime / shot.durationSec));
  const burstT = EASINGS.burstSettleDrift(localProgress);
  const easeOutE = EASINGS.easeOutExpo(localProgress);
  const easeInOutE = EASINGS.easeInOutExpo(localProgress);
  const smoothT = EASINGS.smoothstep(localProgress);

  const [sx, sy, sz] = shot.camera.startPos;
  const [ex, ey, ez] = shot.camera.endPos;
  const [lx, ly, lz] = shot.camera.lookAt;

  let camX = sx + (ex - sx) * burstT;
  let camY = sy + (ey - sy) * burstT;
  let camZ = sz + (ez - sz) * burstT;
  let lookX = lx;
  let lookY = ly;
  let lookZ = lz;
  let cameraFov = shot.camera.fov || BASE_CAMERA_FOV;

  // Dynamic snap-in punch FOV kick on the first 0.28s of every cut for crisp fast-paced energy
  const cutKick = Math.max(0, 1 - localTime / 0.28);
  const cutPunch = cutKick * cutKick * 3.8;

  switch (shot.camera.motion) {
    case 'fast_dolly_push_in': {
      // Energetic punch-in right out of frame 0 into crisp hero framing + subtle float drift
      const t = burstT;
      camX = sx + (ex - sx) * t + Math.sin(localProgress * Math.PI * 2) * 0.25;
      camY = sy + (ey - sy) * t + Math.sin(localTime * 1.4) * 0.06;
      camZ = (sz + 1.8) + (ez - (sz + 1.8)) * t;
      lookY = ly + Math.sin(localTime * 1.1) * 0.04;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + cutPunch * 0.8;
      break;
    }

    case 'snappy_arc_orbit_right': {
      // Fast sweeping polar arc around the upgraded Holstein & Jersey cows
      const t = EASINGS.easeInOutCubic(localProgress);
      const rStart = Math.hypot(sx - lx, sz - lz);
      const rEnd = Math.hypot(ex - lx, ez - lz);
      const thetaStart = Math.atan2(sx - lx, sz - lz) - 0.16;
      const thetaEnd = Math.atan2(ex - lx, ez - lz) + 0.16;
      const radius = (rStart + (rEnd - rStart) * t) * (1 - 0.07 * Math.sin(localProgress * Math.PI));
      const theta = thetaStart + (thetaEnd - thetaStart) * t;
      camX = lx + Math.sin(theta) * radius;
      camZ = lz + Math.cos(theta) * radius;
      camY = sy + (ey - sy) * smoothT + 0.18 * Math.sin(localProgress * Math.PI);
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + cutPunch;
      break;
    }

    case 'whip_pan_to_crane_tilt': {
      // Rapid horizontal whip pan into shed, then soaring crane lift unveiling high ventilated roof!
      if (localProgress < 0.36) {
        const p = EASINGS.easeOutExpo(localProgress / 0.36);
        camX = (sx - 2.6) + (0.4 - (sx - 2.6)) * p;
        camY = sy;
        camZ = sz + 0.6;
        lookX = lx - 4.0 * (1 - p);
        lookY = ly - 0.15;
      } else {
        const p = EASINGS.easeInOutCubic((localProgress - 0.36) / 0.64);
        camX = 0.4 + (ex - 0.4) * p;
        camY = sy + (ey - sy) * p;
        camZ = (sz + 0.6) + (ez - (sz + 0.6)) * p;
        lookX = lx;
        lookY = (ly - 0.15) + 0.75 * p;
      }
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + cutPunch * 0.6;
      break;
    }

    case 'fast_horizontal_track': {
      // Crisp parallel dolly gliding swiftly from chopped fodder chari -> sparkling water trough
      const t = EASINGS.burstSettleDrift(localProgress);
      const dx = (ex - sx) * 1.18;
      camX = (sx - 0.6) + dx * t;
      camY = sy + (ey - sy) * t;
      camZ = sz + (ez - sz) * t;
      lookX = lx - 1.8 + 3.6 * t;
      lookY = ly;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + cutPunch * 0.6;
      break;
    }

    case 'fast_glide_past_crops': {
      // Low-angle energetic rush skimming across swaying Napier & Pakchong grass
      const t = EASINGS.easeInOutQuad(localProgress);
      camX = (sx - 1.2) + (ex + 1.2 - (sx - 1.2)) * t;
      camY = sy + Math.sin(localProgress * Math.PI) * 0.55;
      camZ = sz - Math.sin(localProgress * Math.PI) * 1.2;
      lookX = lx - 1.4 + 2.8 * t;
      lookY = ly + 0.1;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + 2.0 * Math.sin(localProgress * Math.PI);
      break;
    }

    case 'dolly_zoom_and_pan_to_drums': {
      // Subtle Vertigo-inspired FOV tighten while briskly sweeping right onto blue silage drums
      const t = EASINGS.easeInOutCubic(localProgress);
      camX = (sx - 0.8) + (ex + 0.5 - (sx - 0.8)) * t;
      camY = sy + (ey - sy) * t;
      camZ = sz + (ez - sz) * t + 0.9 * t;
      lookX = lx - 1.2 + 2.8 * t;
      lookY = ly;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + 5.5 * (1 - t) - 2.2 * t;
      break;
    }

    case 'smooth_push_in_with_shield_pop': {
      // Confident push-in peaking right as the emerald health shield dome pops in
      const t = burstT;
      camX = sx + Math.sin(localProgress * Math.PI) * 0.8;
      camY = sy + (ey - sy) * t + 0.15 * Math.sin(localProgress * Math.PI);
      camZ = (sz + 1.2) + (ez - (sz + 1.2)) * t;
      lookY = ly + 0.18 * Math.sin(localProgress * Math.PI);
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + cutPunch * 1.1;
      break;
    }

    case 'quick_whip_pan_right': {
      // Ultra-snappy 2.4s whip pan snapping attention immediately onto the quarantine isolation pen
      const t = easeInOutE;
      camX = (sx - 2.4) + (ex + 0.4 - (sx - 2.4)) * t;
      camY = sy;
      camZ = sz - 0.5 * Math.sin(t * Math.PI);
      lookX = -2.2 + (lx + 1.0 - -2.2) * t;
      lookY = ly;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + 4.5 * Math.sin(t * Math.PI);
      break;
    }

    case 'fast_dolly_in_to_calves': {
      // Punchy energetic dive straight toward the newborn calves & golden colostrum bucket
      const t = burstT;
      camX = Math.sin(localProgress * Math.PI) * -0.9;
      camY = (sy + 0.6) + (ey - (sy + 0.6)) * t;
      camZ = (sz + 1.4) + (ez - (sz + 1.4)) * t;
      lookY = ly - 0.08 * t;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + cutPunch * 0.9;
      break;
    }

    case 'pan_left_to_right_growth': {
      // Dynamic whip sweep from Qurbani bull on left across center farmer to milking heifer on right
      const t = easeInOutE;
      camX = (sx - 0.8) + (ex + 0.8 - (sx - 0.8)) * t;
      camY = sy - 0.2 * Math.sin(t * Math.PI);
      camZ = sz - 0.9 * Math.sin(t * Math.PI);
      lookX = -2.4 + 4.8 * t;
      lookY = ly + 0.1;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + cutPunch * 0.7;
      break;
    }

    case 'crane_dive_underground_cutaway': {
      // Exciting vertical crane dive from surface stove blue flame right into underground biogas dome!
      const t = EASINGS.easeInOutCubic(localProgress);
      camX = Math.sin(localProgress * Math.PI) * 0.7;
      camY = (sy + 0.8) + (ey - (sy + 0.8)) * t;
      camZ = sz - 0.8 * Math.sin(localProgress * Math.PI);
      lookX = 0;
      lookY = 1.65 - 2.35 * t;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + 2.8 * Math.sin(localProgress * Math.PI);
      break;
    }

    case 'epic_crane_rise_and_pullback': {
      // Heroic grand finale crane ascent & dramatic pullback revealing all 15 cows, van, solar barn & house!
      const t = EASINGS.easeOutCubic(localProgress);
      camX = Math.sin(localProgress * Math.PI * 0.85) * 1.4;
      camY = sy + (ey - sy + 1.4) * t;
      camZ = (sz - 0.8) + (ez + 2.4 - (sz - 0.8)) * t;
      lookX = 0;
      lookY = ly + 0.5 * t;
      cameraFov = (shot.camera.fov || BASE_CAMERA_FOV) + 4.0 * t;
      break;
    }

    default: {
      const t = easeOutE;
      camX = sx + (ex - sx) * t;
      camY = sy + (ey - sy) * t;
      camZ = sz + (ez - sz) * t;
      break;
    }
  }

  // Match active SRT cue
  let activeSrtCue: SrtCue | null = null;
  for (const cue of timeline.srtCues) {
    if (clampedTime >= cue.startSec && clampedTime < cue.endSec) {
      activeSrtCue = cue;
      break;
    }
  }
  if (
    !activeSrtCue &&
    timeline.srtCues.length > 0 &&
    clampedTime >= timeline.totalDurationSec - 0.5
  ) {
    activeSrtCue = timeline.srtCues[timeline.srtCues.length - 1];
  }

  const srtProgress = activeSrtCue
    ? Math.min(
        1,
        Math.max(
          0,
          (clampedTime - activeSrtCue.startSec) /
            Math.max(0.1, activeSrtCue.endSec - activeSrtCue.startSec),
        ),
      )
    : localProgress;

  return {
    shot,
    shotIndex,
    totalDurationSec: timeline.totalDurationSec,
    globalTime: clampedTime,
    localTime,
    localProgress,
    easedProgress: burstT,
    cameraPos: [camX, camY, camZ],
    cameraLookAt: [lookX, lookY, lookZ],
    cameraFov,
    activeSrtCue,
    srtProgress,
  };
}
