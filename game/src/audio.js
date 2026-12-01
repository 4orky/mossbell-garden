// Mossbell Garden — every sound is synthesized with WebAudio at play time:
// no audio files, no network. A pluck for planting, a splash for watering,
// a chime for harvest, a ding for coins, a soft chord for a new day.
let audioCtx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ctx() {
  if (audioCtx) return audioCtx;
  try {
    const AC = window.AudioContext ?? window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  } catch {
    return null;
  }
  return audioCtx;
}

/** Call from the first user gesture so the browser unlocks sound. */
export function unlockAudio() {
  const ac = ctx();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

function tone(freq, startAt, duration, type = 'triangle', volume = 0.12) {
  const ac = ctx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + startAt);
  gain.gain.setValueAtTime(0, ac.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(volume, ac.currentTime + startAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(ac.currentTime + startAt);
  osc.stop(ac.currentTime + startAt + duration + 0.05);
}

function noise(startAt, duration, filterFreq = 1800, volume = 0.1) {
  const ac = ctx();
  if (!ac || muted) return;
  const length = Math.max(1, Math.floor(ac.sampleRate * duration));
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const gain = ac.createGain();
  gain.gain.value = volume;
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start(ac.currentTime + startAt);
}

export const sfx = {
  plant() {
    tone(520, 0, 0.16);
    tone(780, 0.07, 0.2);
  },
  water() {
    noise(0, 0.35, 1400, 0.12);
    tone(300, 0.05, 0.2, 'sine', 0.05);
  },
  harvest() {
    tone(660, 0, 0.18);
    tone(880, 0.08, 0.18);
    tone(1320, 0.16, 0.3);
  },
  coin() {
    tone(988, 0, 0.12);
    tone(1319, 0.07, 0.22);
  },
  click() {
    tone(440, 0, 0.07, 'sine', 0.06);
  },
  error() {
    tone(160, 0, 0.18, 'square', 0.05);
  },
  newDay() {
    tone(392, 0, 0.35, 'sine', 0.07);
    tone(523, 0.1, 0.35, 'sine', 0.07);
    tone(659, 0.2, 0.5, 'sine', 0.07);
  },
  quest() {
    tone(523, 0, 0.15);
    tone(659, 0.1, 0.15);
    tone(784, 0.2, 0.15);
    tone(1047, 0.3, 0.35);
  },
};
