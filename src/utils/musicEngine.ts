/**
 * Lush orchestral-style "Noche de Vals" (3/4 Viennese ballroom waltz) using Web Audio API.
 * Features warm string pads, cello bass, harp chords, grand piano/celesta melody,
 * and a soft ballroom hall echo tail. Also supports uploading a custom MP3/audio file.
 */

interface WaltzBar {
  bass: number;
  pad: [number, number, number];
  harp: [number, number, number];
  melody: Array<{ freq: number; beat: number; dur: number }>;
}

const N = {
  G2: 98.0,
  A2: 110.0,
  Bb2: 116.54,
  C3: 130.81,
  D3: 146.83,
  E3: 164.81,
  F3: 174.61,
  G3: 196.0,
  A3: 220.0,
  Bb3: 233.08,
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  Bb4: 466.16,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

// Romantic F major / D minor ballroom waltz (16-bar graceful phrase)
const NOCHE_DE_VALS_BARS: WaltzBar[] = [
  {
    bass: N.F3,
    pad: [N.F3, N.A3, N.C4],
    harp: [N.A3, N.C4, N.F4],
    melody: [
      { freq: N.C5, beat: 0, dur: 1.9 },
      { freq: N.A4, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.F3,
    pad: [N.F3, N.A3, N.C4],
    harp: [N.A3, N.C4, N.F4],
    melody: [
      { freq: N.F5, beat: 0, dur: 2.0 },
      { freq: N.E5, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.Bb2,
    pad: [N.Bb3, N.D4, N.F4],
    harp: [N.D4, N.F4, N.Bb4],
    melody: [
      { freq: N.D5, beat: 0, dur: 1.5 },
      { freq: N.E5, beat: 1.5, dur: 0.75 },
      { freq: N.D5, beat: 2.25, dur: 0.75 },
    ],
  },
  {
    bass: N.C3,
    pad: [N.G3, N.Bb3, N.E4],
    harp: [N.G3, N.C4, N.E4],
    melody: [{ freq: N.C5, beat: 0, dur: 2.8 }],
  },
  {
    bass: N.D3,
    pad: [N.F3, N.A3, N.D4],
    harp: [N.A3, N.D4, N.F4],
    melody: [
      { freq: N.A4, beat: 0, dur: 1.0 },
      { freq: N.D5, beat: 1, dur: 1.0 },
      { freq: N.F5, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.G2,
    pad: [N.G3, N.Bb3, N.D4],
    harp: [N.Bb3, N.D4, N.G4],
    melody: [
      { freq: N.G5, beat: 0, dur: 1.9 },
      { freq: N.F5, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.C3,
    pad: [N.G3, N.C4, N.E4],
    harp: [N.C4, N.E4, N.G4],
    melody: [
      { freq: N.E5, beat: 0, dur: 1.9 },
      { freq: N.D5, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.F3,
    pad: [N.F3, N.A3, N.C4],
    harp: [N.A3, N.C4, N.F4],
    melody: [
      { freq: N.C5, beat: 0, dur: 1.6 },
      { freq: N.A4, beat: 1.6, dur: 1.3 },
    ],
  },
  {
    bass: N.A2,
    pad: [N.F3, N.A3, N.C4],
    harp: [N.C4, N.F4, N.A4],
    melody: [
      { freq: N.C5, beat: 0, dur: 1.0 },
      { freq: N.F5, beat: 1, dur: 1.0 },
      { freq: N.A5, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.Bb2,
    pad: [N.Bb3, N.D4, N.F4],
    harp: [N.D4, N.F4, N.Bb4],
    melody: [
      { freq: N.G5, beat: 0, dur: 2.0 },
      { freq: N.F5, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.G2,
    pad: [N.G3, N.Bb3, N.D4],
    harp: [N.Bb3, N.D4, N.G4],
    melody: [
      { freq: N.D5, beat: 0, dur: 1.4 },
      { freq: N.E5, beat: 1.4, dur: 0.8 },
      { freq: N.F5, beat: 2.2, dur: 0.8 },
    ],
  },
  {
    bass: N.C3,
    pad: [N.G3, N.Bb3, N.E4],
    harp: [N.G3, N.C4, N.E4],
    melody: [
      { freq: N.G5, beat: 0, dur: 2.0 },
      { freq: N.E5, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.D3,
    pad: [N.F3, N.A3, N.D4],
    harp: [N.A3, N.D4, N.F4],
    melody: [
      { freq: N.F5, beat: 0, dur: 2.0 },
      { freq: N.D5, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.Bb2,
    pad: [N.Bb3, N.D4, N.F4],
    harp: [N.D4, N.F4, N.Bb4],
    melody: [
      { freq: N.D5, beat: 0, dur: 1.0 },
      { freq: N.C5, beat: 1, dur: 1.0 },
      { freq: N.Bb4, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.C3,
    pad: [N.G3, N.C4, N.E4],
    harp: [N.G3, N.C4, N.E4],
    melody: [
      { freq: N.A4, beat: 0, dur: 1.9 },
      { freq: N.G4, beat: 2, dur: 1.0 },
    ],
  },
  {
    bass: N.F3,
    pad: [N.F3, N.A3, N.C4],
    harp: [N.A3, N.C4, N.F4],
    melody: [{ freq: N.F4, beat: 0, dur: 2.9 }],
  },
];

const BEAT_DURATION_SEC = 0.58; // ~103 BPM sweeping romantic waltz

export class WaltzMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private timerId: number | null = null;
  private barIndex = 0;
  private isPlaying = false;
  private customAudio: HTMLAudioElement | null = null;
  private customObjectUrl: string | null = null;
  private volume = 0.5;
  private customLabel: string | null = null;

  public getTrackLabel(): string {
    return this.customLabel ?? 'Noche de Vals';
  }

  public isCustomTrack(): boolean {
    return this.customAudio !== null;
  }

  public getPlaying(): boolean {
    return this.isPlaying;
  }

  public setVolume(next: number): void {
    this.volume = Math.max(0, Math.min(1, next));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume * 0.42, this.ctx.currentTime, 0.05);
    }
    if (this.customAudio) {
      this.customAudio.volume = this.volume;
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public loadCustomFile(file: File): void {
    this.stop();
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
    }
    this.customObjectUrl = URL.createObjectURL(file);
    const audio = new Audio(this.customObjectUrl);
    audio.loop = true;
    audio.volume = this.volume;
    this.customAudio = audio;
    this.customLabel = file.name.replace(/\.[^.]+$/, '');
  }

  public clearCustomFile(): void {
    this.stop();
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }
    this.customLabel = null;
  }

  public async play(): Promise<void> {
    if (this.isPlaying) {
      return;
    }

    if (this.customAudio) {
      await this.customAudio.play();
      this.isPlaying = true;
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume * 0.42;
      this.masterGain.connect(this.ctx.destination);

      // Gentle ballroom delay/reverb send for warm spaciousness
      const send = this.ctx.createGain();
      send.gain.value = 0.28;
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.29;
      const feedback = this.ctx.createGain();
      feedback.gain.value = 0.34;
      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1800;

      send.connect(delay);
      delay.connect(lowpass);
      lowpass.connect(feedback);
      feedback.connect(delay);
      lowpass.connect(this.masterGain);
      this.reverbSend = send;
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.isPlaying = true;
    this.scheduleCurrentBar();
    const barMs = BEAT_DURATION_SEC * 3 * 1000;
    this.timerId = window.setInterval(() => {
      if (this.isPlaying) {
        this.scheduleCurrentBar();
      }
    }, barMs);
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.customAudio) {
      this.customAudio.pause();
    }
  }

  public stop(): void {
    this.pause();
    this.barIndex = 0;
    if (this.customAudio) {
      this.customAudio.currentTime = 0;
    }
  }

  public dispose(): void {
    this.stop();
    if (this.customObjectUrl) {
      URL.revokeObjectURL(this.customObjectUrl);
      this.customObjectUrl = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }

  private scheduleCurrentBar(): void {
    if (!this.ctx || !this.masterGain) {
      return;
    }
    const bar = NOCHE_DE_VALS_BARS[this.barIndex % NOCHE_DE_VALS_BARS.length];
    this.barIndex += 1;

    const start = this.ctx.currentTime + 0.04;
    const barDur = BEAT_DURATION_SEC * 3;

    // 1. Warm cello bass on beat 1
    this.playCelloBass(bar.bass, start, BEAT_DURATION_SEC * 2.6, 0.24);

    // 2. Soft ballroom string pad sustaining the whole bar
    for (const freq of bar.pad) {
      this.playStringPad(freq, start, barDur * 1.05, 0.065);
    }

    // 3. Delicate harp arpeggiated accompaniment on beats 2 & 3
    for (const beat of [1, 2]) {
      const beatStart = start + beat * BEAT_DURATION_SEC;
      bar.harp.forEach((freq, idx) => {
        this.playHarpPluck(freq, beatStart + idx * 0.032, BEAT_DURATION_SEC * 1.15, 0.09);
      });
    }

    // 4. Expressive celesta / grand piano melody
    for (const event of bar.melody) {
      const t = start + event.beat * BEAT_DURATION_SEC;
      this.playBallroomLead(event.freq, t, event.dur * BEAT_DURATION_SEC, 0.26);
    }
  }

  private playCelloBass(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.masterGain) {
      return;
    }
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playStringPad(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.masterGain) {
      return;
    }
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 1.003, startTime); // Gentle chorus warmth

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(950, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.35);
    gain.gain.setValueAtTime(peakGain * 0.85, startTime + duration - 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbSend) {
      gain.connect(this.reverbSend);
    }

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.08);
    osc2.stop(startTime + duration + 0.08);
  }

  private playHarpPluck(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.masterGain) {
      return;
    }
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbSend) {
      gain.connect(this.reverbSend);
    }

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  private playBallroomLead(freq: number, startTime: number, duration: number, peakGain: number): void {
    if (!this.ctx || !this.masterGain) {
      return;
    }
    const fundamental = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const overtoneGain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, startTime);
    overtoneGain.gain.value = 0.16;

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, startTime);

    const release = Math.max(duration * 1.18, 0.9);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + release);

    fundamental.connect(filter);
    overtone.connect(overtoneGain);
    overtoneGain.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    if (this.reverbSend) {
      gain.connect(this.reverbSend);
    }

    fundamental.start(startTime);
    overtone.start(startTime);
    fundamental.stop(startTime + release + 0.06);
    overtone.stop(startTime + release + 0.06);
  }
}
