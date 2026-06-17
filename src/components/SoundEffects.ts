/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundController {
  private ctx: AudioContext | null = null;
  private enabled: boolean = true;
  private birdIntervalId: any = null;

  constructor() {
    // Lazy initialisation on first interaction
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    if (this.enabled) {
      this.startBirdAmbience();
    }
  }

  setEnabled(val: boolean) {
    this.enabled = val;
    if (val) {
      this.initCtx();
      this.startBirdAmbience();
    } else {
      this.stopBirdAmbience();
    }
  }

  private startBirdAmbience() {
    if (this.birdIntervalId) return;
    // Trigger immediately
    setTimeout(() => this.playBirdAmbientChirp(), 1000);
    
    this.birdIntervalId = setInterval(() => {
      this.playBirdAmbientChirp();
    }, 6000 + Math.random() * 6000); // Trigger a soothing bird chirp every 6-12 seconds randomly
  }

  private stopBirdAmbience() {
    if (this.birdIntervalId) {
      clearInterval(this.birdIntervalId);
      this.birdIntervalId = null;
    }
  }

  playBirdAmbientChirp() {
    if (!this.enabled) return;
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      try {
        this.ctx.resume();
      } catch (e) {
        return; // standard browser auto-play blocker
      }
    }

    const now = this.ctx.currentTime;
    const count = 3 + Math.floor(Math.random() * 4); // 3 to 6 chirping beats in a series
    const chirpDuration = 0.05 + Math.random() * 0.04;
    const gap = 0.04 + Math.random() * 0.05;
    const baseFreq = 1800 + Math.random() * 1400; // high organic pitch
    const isUpDown = Math.random() > 0.5;

    // Utilize Stereo Panner if available for audio immersion
    let pannerNode: StereoPannerNode | null = null;
    try {
      if (this.ctx.createStereoPanner) {
        pannerNode = this.ctx.createStereoPanner();
        pannerNode.pan.setValueAtTime((Math.random() - 0.5) * 1.6, now); // randomized panning
        pannerNode.connect(this.ctx.destination);
      }
    } catch (_) {
      // safe fallback
    }

    const destinationNode = pannerNode || this.ctx.destination;

    for (let i = 0; i < count; i++) {
      const chirpStart = now + i * (chirpDuration + gap);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';

      // Natural bird chirp curve: rapid pitch sweeps
      const f1 = baseFreq + (isUpDown ? 600 : -400) + Math.sin(i * 1.5) * 200;
      const f2 = baseFreq + (isUpDown ? 1600 : 300) + Math.cos(i * 1.5) * 350;

      osc.frequency.setValueAtTime(f1, chirpStart);
      osc.frequency.exponentialRampToValueAtTime(f2, chirpStart + chirpDuration);

      // Soft build up and exponential fade out
      gain.gain.setValueAtTime(0.0001, chirpStart);
      gain.gain.linearRampToValueAtTime(0.012 + Math.random() * 0.016, chirpStart + chirpDuration * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.0001, chirpStart + chirpDuration);

      osc.connect(gain);
      gain.connect(destinationNode);

      osc.start(chirpStart);
      osc.stop(chirpStart + chirpDuration + 0.01);
    }
  }

  playSwing(powerPercent: number) {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Low 'thwack' body
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(100 + powerPercent * 0.5, now);
    osc.frequency.exponentialRampToValueAtTime(10, now + 0.15);
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
    
    // High metal 'tink' of the club face
    const highOsc = this.ctx.createOscillator();
    const highGain = this.ctx.createGain();
    
    highOsc.type = 'sine';
    highOsc.frequency.setValueAtTime(2000, now);
    highOsc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
    
    highGain.gain.setValueAtTime(0.12 * (powerPercent / 100), now);
    highGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    highOsc.connect(highGain);
    highGain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
    
    highOsc.start(now);
    highOsc.stop(now + 0.06);
  }

  playBounce() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.setValueAtTime(120, now + 0.01);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.07);
  }

  playSplash() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Splash uses synthesized white noise
    const bufferSize = this.ctx.sampleRate * 0.4; // 0.4 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    // Filter to simulate water splash frequency sweep
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(200, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.15);
    filter.frequency.exponentialRampToValueAtTime(400, now + 0.4);
    filter.Q.setValueAtTime(3.0, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.1, now + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.42);
  }

  playBunker() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Sandy thud using low oscillator and noise
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.12);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.16);
  }

  playBooster() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.25);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(300, now);
    osc2.frequency.exponentialRampToValueAtTime(1200, now + 0.25);

    // Apply a bandpass filter to give a sci-fi "whoosh"
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(400, now);
    filter.frequency.exponentialRampToValueAtTime(2000, now + 0.25);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.3);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
    
    osc2.start(now);
    osc2.stop(now + 0.3);
  }

  playCupIn() {
    if (!this.enabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Beautiful plastic flag pole clink & cup landing sound
    const clink1 = this.ctx.createOscillator();
    const clink2 = this.ctx.createOscillator();
    const clinkGain = this.ctx.createGain();

    clink1.type = 'sine';
    clink1.frequency.setValueAtTime(2200, now);
    clink1.frequency.setValueAtTime(1900, now + 0.015);
    clink1.frequency.exponentialRampToValueAtTime(1000, now + 0.08);

    clink2.type = 'sine';
    clink2.frequency.setValueAtTime(2600, now);
    clink2.frequency.setValueAtTime(2350, now + 0.02);
    clink2.frequency.exponentialRampToValueAtTime(1200, now + 0.08);

    clinkGain.gain.setValueAtTime(0.12, now);
    clinkGain.gain.setValueAtTime(0.08, now + 0.02);
    clinkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    clink1.connect(clinkGain);
    clink2.connect(clinkGain);
    clinkGain.connect(this.ctx.destination);

    // Deep cup hollow drop sound, slightly delayed
    const dropOsc = this.ctx.createOscillator();
    const dropGain = this.ctx.createGain();

    dropOsc.type = 'triangle';
    dropOsc.frequency.setValueAtTime(180, now + 0.06);
    dropOsc.frequency.exponentialRampToValueAtTime(90, now + 0.2);

    dropGain.gain.setValueAtTime(0.0, now);
    dropGain.gain.setValueAtTime(0.2, now + 0.06);
    dropGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    dropOsc.connect(dropGain);
    dropGain.connect(this.ctx.destination);

    // Small secondary cup rattle
    const rattleOsc = this.ctx.createOscillator();
    const rattleGain = this.ctx.createGain();
    rattleOsc.type = 'sine';
    rattleOsc.frequency.setValueAtTime(320, now + 0.15);
    rattleOsc.frequency.exponentialRampToValueAtTime(160, now + 0.25);

    rattleGain.gain.setValueAtTime(0.0, now);
    rattleGain.gain.setValueAtTime(0.06, now + 0.15);
    rattleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    rattleOsc.connect(rattleGain);
    rattleGain.connect(this.ctx.destination);

    clink1.start(now);
    clink1.stop(now + 0.15);
    clink2.start(now);
    clink2.stop(now + 0.15);

    dropOsc.start(now + 0.05);
    dropOsc.stop(now + 0.25);

    rattleOsc.start(now + 0.14);
    rattleOsc.stop(now + 0.28);
  }
}

export const sounds = new SoundController();
