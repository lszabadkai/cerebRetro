type SoundKey = 'note-added' | 'vote' | 'reveal';

let audioContext: AudioContext | null = null;

const ensureContext = () => {
  if (audioContext) {
    return audioContext;
  }
  if (typeof window === 'undefined' || !('AudioContext' in window)) {
    return null;
  }
  audioContext = new AudioContext();
  return audioContext;
};

const SHAPES: Record<SoundKey, { frequency: number; duration: number; type: OscillatorType }> = {
  'note-added': { frequency: 660, duration: 0.12, type: 'triangle' },
  vote: { frequency: 520, duration: 0.18, type: 'square' },
  reveal: { frequency: 440, duration: 0.35, type: 'sine' }
};

export const playSound = async (key: SoundKey, enabled: boolean) => {
  if (!enabled) {
    return;
  }

  const ctx = ensureContext();
  if (!ctx) {
    return;
  }

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch (error) {
      console.warn('Unable to resume audio context', error);
      return;
    }
  }

  const { frequency, duration, type } = SHAPES[key];

  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

  const now = ctx.currentTime;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
};
