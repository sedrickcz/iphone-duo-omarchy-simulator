import { Track } from './types';

export const PLAYLIST: Track[] = [
  {
    id: 'tokyo-drift',
    title: '01. Shibuya Hyprland (Lo-Fi Synth)',
    artist: 'Omarchy FM',
    bpm: 92,
    durationSec: 184,
    scale: [261.63, 293.66, 311.13, 392.0, 440.0, 523.25, 587.33, 622.25],
    bassLine: [130.81, 130.81, 116.54, 98.0],
    mood: 'Night Coding',
  },
  {
    id: 'arch-pulse',
    title: '02. Pacman Rolling Release',
    artist: 'A20 Silicon',
    bpm: 118,
    durationSec: 212,
    scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 659.25],
    bassLine: [110.0, 130.81, 146.83, 98.0],
    mood: 'Synthwave',
  },
  {
    id: 'kanagawa-mist',
    title: '03. Sumi Ink Rain (Ambient)',
    artist: 'Duo Tape Deck',
    bpm: 74,
    durationSec: 240,
    scale: [196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    bassLine: [98.0, 110.0, 130.81, 87.31],
    mood: 'Deep Focus',
  },
  {
    id: 'winamp-llama',
    title: '04. Whip The Llama (Chiptune)',
    artist: '37signals Retro',
    bpm: 128,
    durationSec: 156,
    scale: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99],
    bassLine: [146.83, 110.0, 123.47, 98.0],
    mood: '8-Bit Arcade',
  },
];

class OmarchySynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private timer: number | null = null;
  private step = 0;
  private currentTrack = PLAYLIST[0];
  private isPlaying = false;
  private volume = 0.45;
  private onTick?: (progressDelta: number, spectrum: number[]) => void;

  private ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.28;
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.28, this.ctx.currentTime, 0.04);
    }
  }

  public start(track: Track, onTick: (progressDelta: number, spectrum: number[]) => void) {
    this.currentTrack = track;
    this.onTick = onTick;
    this.ensureContext();
    this.stopTimer();
    this.isPlaying = true;
    const stepMs = (60 / track.bpm / 2) * 1000;
    this.triggerStep();
    this.timer = window.setInterval(() => this.triggerStep(), stepMs);
  }

  public pause() {
    this.isPlaying = false;
    this.stopTimer();
  }

  public playHingeSound(kind: 'fold' | 'unfold' | 'flex') {
    try {
      this.ensureContext();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // Subtle variable-torque brushed metal friction whoosh
      const dur = kind === 'flex' ? 0.22 : 0.3;
      const bufLen = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        const env = Math.sin((i / bufLen) * Math.PI);
        data[i] = (Math.random() * 2 - 1) * env * 0.12;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(kind === 'fold' ? 950 : 620, now);
      bp.frequency.exponentialRampToValueAtTime(kind === 'fold' ? 420 : 1280, now + dur);
      bp.Q.value = 3.2;

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.08, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);

      // Soft titanium magnetic detent click at end of fold/unfold
      const clickAt = now + (kind === 'flex' ? 0.16 : 0.26);
      const osc = this.ctx.createOscillator();
      const cGain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(kind === 'fold' ? 190 : 280, clickAt);
      osc.frequency.exponentialRampToValueAtTime(75, clickAt + 0.045);

      cGain.gain.setValueAtTime(0.001, clickAt);
      cGain.gain.linearRampToValueAtTime(0.11, clickAt + 0.004);
      cGain.gain.exponentialRampToValueAtTime(0.001, clickAt + 0.055);

      osc.connect(cGain);
      cGain.connect(this.ctx.destination);
      osc.start(clickAt);
      osc.stop(clickAt + 0.06);
    } catch {
      // Ignore if audio context not permitted yet
    }
  }

  private stopTimer() {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  private triggerStep() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const track = this.currentTrack;
    const stepDur = 60 / track.bpm / 2;

    // Warm synth pad / lead arp
    const pattern = [0, 2, 4, 3, 5, 4, 2, 7, 1, 3, 5, 2, 6, 4, 3, 0];
    const noteIdx = pattern[this.step % pattern.length] % track.scale.length;
    const freq = track.scale[noteIdx];

    if (this.step % 2 === 0 || this.step % 7 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      osc.type = track.mood === '8-Bit Arcade' ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(track.mood === 'Deep Focus' ? 1100 : 2100, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 1.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + stepDur * 1.7);
    }

    // Bass pulse every 4 steps
    if (this.step % 4 === 0) {
      const bassFreq = track.bassLine[Math.floor(this.step / 4) % track.bassLine.length];
      const bass = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bass.type = 'sine';
      bass.frequency.setValueAtTime(bassFreq, now);
      bassGain.gain.setValueAtTime(0.001, now);
      bassGain.gain.linearRampToValueAtTime(0.32, now + 0.02);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 3.4);
      bass.connect(bassGain);
      bassGain.connect(this.masterGain);
      bass.start(now);
      bass.stop(now + stepDur * 3.5);
    }

    // Subtle soft hi-hat click on off-beats
    if (this.step % 2 === 1 && track.mood !== 'Deep Focus') {
      const bufferSize = this.ctx.sampleRate * 0.03;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) output[i] = Math.random() * 2 - 1;
      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 6500;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.05, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      whiteNoise.connect(hp);
      hp.connect(ng);
      ng.connect(this.masterGain);
      whiteNoise.start(now);
    }

    this.step++;

    // Sample spectrum
    const spectrum: number[] = [];
    if (this.analyser) {
      const data = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.getByteFrequencyData(data);
      for (let i = 0; i < 16; i++) {
        const val = data[i] / 255;
        spectrum.push(Math.max(0.08, Math.min(1, val * 1.6 + Math.random() * 0.14)));
      }
    } else {
      for (let i = 0; i < 16; i++) spectrum.push(0.2 + Math.random() * 0.6);
    }

    this.onTick?.(stepDur, spectrum);
  }
}

export const synthEngine = new OmarchySynthEngine();
