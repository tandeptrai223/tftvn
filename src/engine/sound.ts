import type { HeroId } from '../data/heroes';
import type { SoundEffect } from './types';

let ctx: AudioContext | null = null;
let master: GainNode;
let noise: AudioBuffer;
let muted = false;
let bank: AudioBuffer | undefined;
let mix: DynamicsCompressorNode;

let theme: AudioBuffer | undefined;
let warDrums: AudioBuffer | undefined;
let fighting = false;
let bell: AudioBuffer | undefined;
const alerts: AudioBufferSourceNode[] = [];

// A short bronze strike with a woody attack. Its inharmonic overtones decay
// independently so the cue stays distinct from both the flute and combat hits.
function makeBell(ac: AudioContext) {
  const buffer = ac.createBuffer(1, Math.round(ac.sampleRate * 0.42), ac.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const t = i / ac.sampleRate;
    const angle = 2 * Math.PI * t;
    samples[i] =
      Math.min(1, t * 600) *
      (0.38 * Math.sin(angle * 845) * Math.exp(-14 * t) +
        0.21 * Math.sin(angle * 1947) * Math.exp(-23 * t) +
        0.12 * Math.sin(angle * 3180) * Math.exp(-44 * t) +
        0.42 * Math.sin(angle * 220) * Math.exp(-34 * t));
  }
  return buffer;
}

// Schedule on the audio clock so a slow render frame cannot bunch the cues.
function scheduleAlerts(ac: AudioContext, left: number) {
  if (alerts.length || left <= 0) return;
  bell ??= makeBell(ac);
  const end = ac.currentTime + left;
  for (let seconds = 5; seconds >= 1; seconds--) {
    if (seconds > left) continue;
    const source = ac.createBufferSource();
    source.buffer = bell;
    source.playbackRate.value = seconds === 1 ? 1.24 : 1;
    const gain = ac.createGain();
    gain.gain.value = 0.25 + (5 - seconds) * 0.035;
    source.connect(gain).connect(master);
    source.start(end - seconds);
    alerts.push(source);
  }
}

let prepDeadline = 0;
let playing: { source: AudioBufferSourceNode; volume: GainNode } | undefined;

function syncTheme() {
  if (!ctx || muted || ctx.state !== 'running') return;
  const left = (prepDeadline - performance.now()) / 1000;
  if (!fighting) scheduleAlerts(ctx, left);
  const track = fighting ? warDrums : theme;
  if (playing || !track || (!fighting && left < 0.5)) return;
  const source = ctx.createBufferSource();
  const volume = ctx.createGain();
  source.buffer = track;
  source.loop = fighting;
  source.connect(volume).connect(master);
  const now = ctx.currentTime;
  volume.gain.setValueAtTime(0, now);
  volume.gain.linearRampToValueAtTime(fighting ? 0.38 : 0.45, now + (fighting ? 0.05 : 0.2));
  if (!fighting) {
    volume.gain.setTargetAtTime(0.26, now + Math.max(0.21, left - 5.2), 0.1);
  }
  // A late first gesture should still hear the ending in time with the bar.
  source.start(now, fighting ? 0 : Math.max(0, track.duration - left));
  playing = { source, volume };
  source.onended = () => {
    if (playing?.source === source) playing = undefined;
    source.disconnect();
    volume.disconnect();
  };
}

function stopTheme() {
  for (const cue of alerts.splice(0)) {
    cue.stop();
    cue.disconnect();
  }
  if (playing && ctx) {
    const { source, volume } = playing;
    playing = undefined;
    volume.gain.cancelScheduledValues(ctx.currentTime);
    volume.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    source.stop(ctx.currentTime + 0.26);
  }
}

export function setPrepDeadline(deadline: number) {
  prepDeadline = deadline;
  if (fighting) return;
  stopTheme();
  if (deadline) syncTheme();
}

export function setBattleMusic(active: boolean) {
  if (active === fighting) return;
  stopTheme();
  fighting = active;
  syncTheme();
}

// Browsers can block the automatic first round until a trusted user gesture.
export function unlockAudio() {
  if (muted || ctx?.state === 'running' || typeof window === 'undefined') return;
  if (!ctx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    try {
      ctx = new AudioCtx();
    } catch {
      return;
    }
    master = ctx.createGain();
    master.connect(ctx.destination);
    mix = ctx.createDynamicsCompressor();
    mix.threshold.value = -14;
    mix.ratio.value = 5;
    mix.attack.value = 0.003;
    mix.release.value = 0.14;
    mix.connect(master);
    const ac = ctx;
    ac.onstatechange = syncTheme;
    void fetch('/audio/war-drums.mp3')
      .then((r) => r.arrayBuffer())
      .then((bytes) => ac.decodeAudioData(bytes))
      .then((decoded) => {
        warDrums = decoded;
        syncTheme();
      })
      .catch(() => {
        /* The other tracks remain independent. */
      });
    void fetch('/audio/prepare.mp3')
      .then((r) => r.arrayBuffer())
      .then((bytes) => ac.decodeAudioData(bytes))
      .then((decoded) => {
        theme = decoded;
        syncTheme();
      })
      .catch(() => {
        /* A missing theme must never block the round. */
      });
    void fetch('/audio/battle.mp3')
      .then((r) => r.arrayBuffer())
      .then((bytes) => ac.decodeAudioData(bytes))
      .then((decoded) => {
        bank = decoded;
      })
      .catch(() => {
        /* Keep procedural effects on unsupported devices. */
      });
    syncTheme();
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    // Keep synthesis independent of gameplay randomness.
    let seed = 4729;
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      samples[i] = seed / 2147483648 - 1;
    }
  }
  if (ctx.state !== 'running') void ctx.resume().catch(() => {});
}

export function setMuted(m: boolean) {
  muted = m;
  if (!m) {
    unlockAudio();
    syncTheme();
  }
  if (ctx) master.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.005);
}

export function isMuted(): boolean {
  return muted;
}

function playTone(
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delay = 0,
) {
  const ac = ctx;
  if (!ac) return;
  const now = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(mix);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playNoiseBurst(duration: number, filterFreq: number, volume = 0.06, delay = 0) {
  const ac = ctx;
  if (!ac) return;
  const src = ac.createBufferSource();
  src.buffer = noise;

  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, ac.currentTime + delay);

  const gain = ac.createGain();
  const now = ac.currentTime + delay;
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(mix);
  src.start(now, now % 0.4);
  src.stop(now + duration + 0.02);
}

// Coalesce simultaneous strikes, including multiple simulation steps at double speed.
const spacing: Partial<Record<SoundEffect, number>> = {
  swing: 0.09,
  melee: 0.055,
  ranged: 0.07,
  impact: 0.065,
  cast: 0.12,
  shield: 0.1,
  buff: 0.12,
  wave: 0.15,
  shatter: 0.1,
  boulder: 0.1,
};
const nextSound: Partial<Record<SoundEffect, number>> = {};
const heavy = new Set(['son_tinh', 'thach_sanh', 'cao_lo', 'da_trang', 'thanh_giong', 'chan_tinh']);
const bows = new Set(['an_duong_vuong', 'mai_an_tiem', 'mau_thuong_ngan']);
const water = new Set(['thuy_tinh', 'ha_ba', 'long_vuong', 'mau_thoai', 'ca_ong', 'lac_long_quan']);

// One-second slots in a single decoded buffer. Short cuts leave room for skill tails.
function playFoley(
  ac: AudioContext,
  buffer: AudioBuffer,
  sfx: SoundEffect,
  hero: HeroId | undefined,
  x: number,
  pitch: number,
) {
  function cue(slot: number, volume: number, speed = 1, duration = 0.98) {
    const source = ac.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = pitch * speed;
    const gain = ac.createGain();
    gain.gain.value = volume;
    const end = ac.currentTime + duration / source.playbackRate.value;
    gain.gain.setValueAtTime(volume, end - 0.04);
    gain.gain.linearRampToValueAtTime(0, end);
    source.connect(gain);
    if (x && ac.createStereoPanner) {
      const pan = ac.createStereoPanner();
      pan.pan.value = Math.max(-0.68, Math.min(0.68, x * 0.16));
      gain.connect(pan).connect(mix);
    } else gain.connect(mix);
    source.start(ac.currentTime, slot, duration);
  }
  switch (sfx) {
    case 'swing':
      cue(2, 0.17, 1.3, 0.21);
      break;
    case 'attack':
    case 'melee':
      hero && heavy.has(hero) ? cue(1, 0.48, 0.91, 0.56) : cue(0, 0.42, 1, 0.52);
      break;
    case 'ranged':
      hero && bows.has(hero) ? cue(3, 0.38, 1, 0.37) : cue(5, 0.22, 1.55, 0.34);
      break;
    case 'impact':
      cue(4, 0.43, 1, 0.35);
      break;
    case 'cast':
      cue(hero && water.has(hero) ? 6 : hero && heavy.has(hero) ? 7 : 5, 0.48);
      break;
    case 'mountain':
      cue(7, 0.75, 0.72);
      break;
    case 'boulder':
      cue(1, 0.55, 0.78);
      break;
    case 'shatter':
      cue(0, 0.39, 0.74);
      cue(7, 0.52);
      break;
    case 'fire_dash':
      cue(5, 0.42, 0.8);
      break;
    case 'wave':
      cue(6, 0.4, 0.87);
      break;
    case 'shield':
      cue(0, 0.22, 1.35, 0.42);
      break;
    case 'buff':
      cue(5, 0.27, 1.3);
      break;
    default:
      return false;
  }
  return true;
}

export function playSfx(sfx: SoundEffect, hero?: HeroId, x = 0) {
  if (muted || !ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const interval = spacing[sfx];
  if (interval) {
    if (now < (nextSound[sfx] ?? 0)) return;
    nextSound[sfx] = now + interval;
  }
  const pitch = 1 + 0.06 * Math.sin(now * 41);
  if (bank && playFoley(ctx, bank, sfx, hero, x, pitch)) return;
  switch (sfx) {
    case 'swing':
      playNoiseBurst(0.15, 1450, 0.07);
      playNoiseBurst(0.09, 3100, 0.11, 0.045);
      break;
    case 'melee': {
      const blunt = hero && heavy.has(hero);
      playNoiseBurst(0.105, blunt ? 2400 : 5200, 0.2);
      playTone((blunt ? 195 : 310) * pitch, blunt ? 52 : 94, blunt ? 0.31 : 0.17, 'triangle', 0.17);
      playTone((blunt ? 710 : 1740) * pitch, blunt ? 370 : 1510, 0.23, 'sine', blunt ? 0.047 : 0.064);
      break;
    }
    case 'ranged':
      if (hero && bows.has(hero)) {
        playNoiseBurst(0.085, 5600, 0.15);
        playTone(540 * pitch, 148, 0.18, 'triangle', 0.094);
      } else {
        playNoiseBurst(0.17, 2100, 0.09);
        playTone(412 * pitch, 1080, 0.22, 'sine', 0.073);
      }
      break;
    case 'impact':
      playNoiseBurst(0.11, 3900, 0.16);
      playTone(332 * pitch, 84, 0.16, 'triangle', 0.125);
      break;
    case 'cast':
      if (hero && heavy.has(hero)) {
        playNoiseBurst(0.38, 2100, 0.22);
        playTone(230, 46, 0.52, 'triangle', 0.19);
      } else if (hero && water.has(hero)) {
        playNoiseBurst(0.54, 3400, 0.16);
        playNoiseBurst(0.42, 1550, 0.18, 0.105);
        playTone(145, 62, 0.62, 'sine', 0.16);
      } else {
        playNoiseBurst(0.28, 3200, 0.15);
        playTone(1020 * pitch, 205, 0.38, 'triangle', 0.091);
        playTone(275, 1520, 0.43, 'sine', 0.067, 0.045);
      }
      break;
    case 'buy':
      // Pentatonic bamboo chime
      playTone(523.25, 659.25, 0.12, 'triangle', 0.07);
      playTone(783.99, 783.99, 0.16, 'sine', 0.05, 0.04);
      break;
    case 'sell':
      playTone(587.33, 440, 0.12, 'triangle', 0.06);
      break;
    case 'roll':
      playNoiseBurst(0.07, 1400, 0.035);
      playTone(392, 523.25, 0.09, 'sine', 0.04);
      break;
    case 'upgrade':
      // Resonant Vietnamese bronze bell triad
      playTone(523.25, 523.25, 0.45, 'sine', 0.08);
      playTone(659.25, 659.25, 0.45, 'sine', 0.07, 0.06);
      playTone(1046.5, 1046.5, 0.65, 'triangle', 0.07, 0.12);
      break;
    case 'combat_start':
      // Bronze Dong Son war drum
      playTone(115, 58, 0.35, 'sine', 0.18);
      playNoiseBurst(0.18, 420, 0.08);
      playTone(145, 72, 0.3, 'sine', 0.12, 0.18);
      break;
    case 'attack':
      playNoiseBurst(0.05, 1200, 0.025);
      break;
    case 'shield':
      playTone(392, 587.33, 0.25, 'sine', 0.07);
      playTone(783.99, 987.77, 0.3, 'triangle', 0.04, 0.04);
      break;
    case 'shatter':
      playNoiseBurst(0.22, 3200, 0.09);
      playTone(620, 140, 0.22, 'sawtooth', 0.07);
      break;
    case 'wave':
      playNoiseBurst(0.55, 850, 0.09);
      playTone(196, 130, 0.45, 'sine', 0.06);
      break;
    case 'mountain':
      playTone(95, 42, 0.55, 'triangle', 0.18);
      playNoiseBurst(0.42, 280, 0.11);
      break;
    case 'boulder':
      playNoiseBurst(0.25, 520, 0.1);
      playTone(140, 52, 0.24, 'triangle', 0.12);
      break;
    case 'fire_dash':
      playNoiseBurst(0.32, 1900, 0.08);
      playTone(280, 520, 0.26, 'sawtooth', 0.05);
      break;
    case 'buff':
      playTone(440, 440, 0.3, 'sine', 0.05);
      playTone(587.33, 587.33, 0.35, 'sine', 0.05, 0.05);
      playTone(880, 880, 0.45, 'triangle', 0.04, 0.1);
      break;
    case 'victory':
      playTone(523.25, 523.25, 0.3, 'triangle', 0.08);
      playTone(659.25, 659.25, 0.3, 'triangle', 0.08, 0.11);
      playTone(783.99, 783.99, 0.35, 'triangle', 0.09, 0.22);
      playTone(1046.5, 1046.5, 0.7, 'sine', 0.1, 0.34);
      break;
    case 'defeat':
      playTone(329.63, 293.66, 0.35, 'triangle', 0.08);
      playTone(261.63, 220, 0.55, 'sine', 0.08, 0.2);
      break;
  }
}
