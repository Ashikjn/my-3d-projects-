import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CUE_TO_FILE = {
  'cow_moo_gentle.mp3': 'public/assets/aistudio/Gentle_cow_moo_farm_ambience_sound_f85f4937.mp3',
  'milk_pour_bucket.mp3': 'public/assets/aistudio/Milk_a_cow_12e594a1.mp3',
  'grass_chop_rustle.mp3': 'public/assets/aistudio/Grass_cutting_5c6ed48f.mp3',
  'gas_stove_flame_whoosh.mp3': 'public/assets/aistudio/Gas_stove_ignition_blue_flame_whoosh_d6a2440a.mp3',
  'calf_cute_moo.mp3': 'public/assets/aistudio/Gentle_cow_moo_farm_ambience_sound_f85f4937.mp3',
  'clean_water_splash.mp3': 'public/assets/aistudio/Big_water_splash_river_sound_6d6b9a8f.mp3',
  'drum_lid_clamp.mp3': 'public/assets/aistudio/Big_button_press_click_sound_5a7c47db.mp3',
  'medical_shield_chime.mp3': 'public/assets/aistudio/Ding_bell_sound_d9fef898.mp3',
  'wooden_gate_latch.mp3': 'public/assets/aistudio/Wooden_door_slam_shut_sound_dcf1cf36.mp3',
  'coins_cash_register.mp3': 'public/assets/aistudio/Ding_bell_sound_d9fef898.mp3',
  'uplifting_finale_swell.mp3': 'public/assets/aistudio/Ding_bell_sound_d9fef898.mp3',
  'breeze_fan_whir.mp3': 'public/assets/aistudio/Water_flowing_in_drain_sewer_sound_39ff4cd0.mp3',
};

function readWavDurationSec(wavPath, fallbackSec = 86.17) {
  try {
    const buf = fs.readFileSync(wavPath);
    if (buf.toString('ascii', 0, 4) !== 'RIFF') return fallbackSec;
    let channels = 1;
    let sampleRate = 24000;
    let bitsPerSample = 16;
    let offset = 12;
    while (offset + 8 <= buf.length) {
      const id = buf.toString('ascii', offset, offset + 4);
      const size = buf.readUInt32LE(offset + 4);
      if (id === 'fmt ' && offset + 24 <= buf.length) {
        channels = buf.readUInt16LE(offset + 10);
        sampleRate = buf.readUInt32LE(offset + 12);
        bitsPerSample = buf.readUInt16LE(offset + 22);
      } else if (id === 'data') {
        const realByteRate = sampleRate * channels * (bitsPerSample / 8);
        if (realByteRate > 0) return size / realByteRate;
      }
      offset += 8 + size;
    }
  } catch {
    // fallback
  }
  return fallbackSec;
}

function buildRenderSfxCues(manifest, totalSec) {
  const mix = manifest.audioTrack || manifest.audioMix || {};
  const sfxMaster = mix.sfxMaxGain ?? mix.sfxMasterGain ?? 0.45;
  const manifestDur = mix.durationSec ?? 86.4;
  const timeScale = manifestDur > 1 ? totalSec / manifestDur : 1;
  const scaleVol = (v) => Number(Math.min(1, v * (sfxMaster / 0.45)).toFixed(3));
  const cues = [];

  for (const shot of manifest.shots) {
    const list = Array.isArray(shot.sfx) ? shot.sfx : shot.sfx ? [shot.sfx] : [];
    for (const entry of list) {
      const file = CUE_TO_FILE[entry.cue];
      if (!file || !fs.existsSync(file)) continue;
      const t = typeof entry.atSec === 'number'
        ? entry.atSec * timeScale
        : (shot.timing.startNorm + (entry.atLocalProgress ?? 0.2) * (shot.timing.endNorm - shot.timing.startNorm)) * totalSec;
      const vol = entry.cue === 'breeze_fan_whir.mp3' ? (entry.volume ?? 0.35) * 0.35 : (entry.volume ?? entry.gain ?? 0.45);
      cues.push({ timeSec: Math.max(0, Math.min(totalSec - 0.1, t)), file, volume: scaleVol(vol) });
    }
  }
  return cues.sort((a, b) => a.timeSec - b.timeSec);
}

function parseArgs() {
  const args = {
    width: 1080,
    height: 1920,
    fps: 30,
    out: 'output/dairy_farm_short.mp4',
    noSubtitles: false,
  };
  for (const a of process.argv.slice(2)) {
    if (a.startsWith('--width=')) args.width = Number(a.split('=')[1]);
    if (a.startsWith('--height=')) args.height = Number(a.split('=')[1]);
    if (a.startsWith('--fps=')) args.fps = Number(a.split('=')[1]);
    if (a.startsWith('--out=')) args.out = a.split('=')[1];
    if (a === '--no-subtitles') args.noSubtitles = true;
  }
  return args;
}

async function run() {
  const { width, height, fps, out, noSubtitles } = parseArgs();
  fs.mkdirSync(path.dirname(out), { recursive: true });

  const { chromium } = await import('playwright');
  const ffmpegPath = (await import('ffmpeg-static')).default;
  const manifest = JSON.parse(
    fs.readFileSync('public/assets/aistudio/dairy_farm_JASON_FILE_SCENE_8a8d6e68.json', 'utf8'),
  );
  const voiceFile = 'public/assets/aistudio/COW_FARMING_e4bd4ba1.wav';
  const bgmFile = 'public/assets/aistudio/Sneaky_comedy_suspense_to_dramatic_climax_BGM_bf87e435.mp3';
  const totalSec = readWavDurationSec(voiceFile, manifest.audioTrack?.durationSec || 86.17);
  const totalFrames = Math.ceil(totalSec * fps);
  const sfxCues = buildRenderSfxCues(manifest, totalSec);

  const viteProc = spawn('npx', ['vite', '--port=4173', '--host=127.0.0.1'], {
    stdio: 'ignore',
    shell: true,
  });

  await new Promise((r) => setTimeout(r, 2500));

  const browser = await chromium.launch({
    args: ['--use-gl=angle', '--use-angle=swiftshader'],
  });
  const page = await browser.newPage({ viewport: { width, height } });
  const renderUrl = `http://127.0.0.1:4173/?render=1${noSubtitles ? '&noSubtitles=1' : ''}`;
  await page.goto(renderUrl, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.sceneReady === true, null, { timeout: 30000 });

  const sfxInputs = sfxCues.flatMap((c) => ['-i', c.file]);
  const sfxFilters = sfxCues.map((c, idx) => {
    const inputIdx = idx + 3;
    const ms = Math.round(c.timeSec * 1000);
    return `[${inputIdx}:a]adelay=${ms}|${ms},volume=${c.volume}[sfx${idx}]`;
  });
  const mixLabels = ['[vo]', '[bgm]', ...sfxCues.map((_, idx) => `[sfx${idx}]`)].join('');
  const voVol = manifest.audioTrack?.voiceoverGain ?? 1.0;
  const bgmVol = manifest.audioTrack?.bgmGain ?? 0.065;
  const filterComplex = [
    `[1:a]volume=${voVol}[vo]`,
    `[2:a]volume=${bgmVol}[bgm]`,
    ...sfxFilters,
    `${mixLabels}amix=inputs=${2 + sfxCues.length}:duration=first:normalize=0[aout]`,
  ].join(';');

  const ffArgs = [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-r', String(fps),
    '-i', 'pipe:0',
    '-i', voiceFile,
    '-stream_loop', '-1', '-i', bgmFile,
    ...sfxInputs,
    '-filter_complex', filterComplex,
    '-map', '0:v',
    '-map', '[aout]',
    '-c:v', 'libx264',
    '-pix_fmt', 'yuv420p',
    '-crf', '18',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-shortest',
    out,
  ];

  const ffmpeg = spawn(ffmpegPath, ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });

  for (let frame = 0; frame < totalFrames; frame++) {
    const t = frame / fps;
    await page.evaluate((sec) => window.setAnimationTime?.(sec), t);
    const png = await page.screenshot({ type: 'png' });
    ffmpeg.stdin.write(png);
  }
  ffmpeg.stdin.end();

  await new Promise((resolve, reject) => {
    ffmpeg.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
  });

  await browser.close();
  viteProc.kill();
  console.log(`Rendered ${totalFrames} frames with ${sfxCues.length} synced SFX to ${out}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
