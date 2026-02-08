export class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true;
  }

  init() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.3;
    this.masterGain.connect(this.ctx.destination);
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playShoot() {
    this.playTone(800, 'square', 0.05, 0.15);
  }

  playExplosion() {
    this.playNoise(0.2, 400);
  }

  playPowerUpCollect() {
    this.playRisingTone(400, 1200, 0.2, 0.2);
  }

  playPlayerHit() {
    this.playTone(80, 'sine', 0.15, 0.3);
  }

  playBossWarning() {
    this.playAlarm(600, 900, 0.25, 6);
  }

  playReload() {
    this.playTone(1500, 'square', 0.02, 0.1);
  }

  playReloadComplete() {
    this.playTone(600, 'square', 0.04, 0.1);
    setTimeout(() => this.playTone(900, 'square', 0.04, 0.1), 60);
  }

  playBomb() {
    this.playNoise(0.4, 200);
    this.playTone(100, 'sine', 0.3, 0.4);
  }

  playCombo() {
    this.playTone(1000, 'sine', 0.06, 0.1);
  }

  // --- Internal ---

  playTone(freq, type, duration, volume) {
    if (!this.ctx || !this.enabled) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration + 0.01);
  }

  playRisingTone(startFreq, endFreq, duration, volume) {
    if (!this.ctx || !this.enabled) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(endFreq, this.ctx.currentTime + duration);
    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(this.ctx.currentTime);
    osc.stop(this.ctx.currentTime + duration + 0.01);
  }

  playNoise(duration, filterFreq) {
    if (!this.ctx || !this.enabled) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    source.start(this.ctx.currentTime);
  }

  playAlarm(freq1, freq2, noteLength, noteCount) {
    if (!this.ctx || !this.enabled) return;
    for (let i = 0; i < noteCount; i++) {
      const freq = i % 2 === 0 ? freq1 : freq2;
      const startTime = this.ctx.currentTime + i * noteLength;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.setValueAtTime(0.001, startTime + noteLength * 0.9);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(startTime);
      osc.stop(startTime + noteLength);
    }
  }
}
