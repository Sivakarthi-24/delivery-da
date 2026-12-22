// DELIVERY DA! - Procedural Web Audio API Sound & Engine Synthesizer

class SoundManager {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
    this.masterVolume = 0.7;
    this.sfxVolume = 0.8;
    this.engineVolume = 0.5;
    this.musicVolume = 0.4;

    // Engine sound state
    this.engineRunning = false;
    this.engineOsc1 = null;
    this.engineOsc2 = null;
    this.engineFilter = null;
    this.engineGain = null;
    this.currentRPM = 0.2; // 0 to 1
    this.currentPitchMultiplier = 1.0;
    this.vehicleType = 'scooter';

    // Festival music synth interval
    this.festivalMusicActive = false;
    this.festivalTimer = null;
    this.currentDialogue = null;
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    } catch (e) {
      console.warn('Web Audio API not supported or blocked:', e);
    }
  }

  ensureContext() {
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (this.isMuted) this.stopDialogue();
    if (this.isMuted && this.engineGain) {
      this.engineGain.gain.setValueAtTime(0, this.ctx.currentTime);
    }
  }

  setMasterVolume(val) {
    this.masterVolume = Math.max(0, Math.min(1, val));
  }

  setSfxVolume(val) {
    this.sfxVolume = Math.max(0, Math.min(1, val));
    if (this.sfxVolume === 0) this.stopDialogue();
  }

  speakTamilDialogue(text) {
    if (
      !text ||
      this.isMuted ||
      this.sfxVolume === 0 ||
      !('speechSynthesis' in window) ||
      typeof SpeechSynthesisUtterance === 'undefined'
    ) {
      return false;
    }

    this.stopDialogue();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ta-IN';
    utterance.rate = 1.08;
    utterance.pitch = 1.12;
    utterance.volume = Math.min(1, this.sfxVolume);

    const tamilVoice = window.speechSynthesis.getVoices()
      .find(voice => /^ta(-|$)/i.test(voice.lang));
    if (tamilVoice) utterance.voice = tamilVoice;

    this.currentDialogue = utterance;
    utterance.onend = () => {
      if (this.currentDialogue === utterance) this.currentDialogue = null;
    };
    utterance.onerror = () => {
      if (this.currentDialogue === utterance) this.currentDialogue = null;
    };
    window.speechSynthesis.speak(utterance);
    return true;
  }

  stopDialogue() {
    if (this.currentDialogue && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      this.currentDialogue = null;
    }
  }

  setEngineVolume(val) {
    this.engineVolume = Math.max(0, Math.min(1, val));
    if (this.engineGain && this.ctx && !this.isMuted) {
      this.engineGain.gain.setValueAtTime(this.engineVolume * this.masterVolume * 0.4, this.ctx.currentTime);
    }
  }

  // ==========================================
  // SCOOTER & VEHICLE ENGINE SYNTHESIZER
  // ==========================================
  startEngine(vehicleConfig = {}) {
    this.ensureContext();
    if (!this.ctx || this.engineRunning) return;

    this.vehicleType = vehicleConfig.type || 'scooter';
    this.currentPitchMultiplier = vehicleConfig.enginePitch || 1.0;

    const t = this.ctx.currentTime;

    // Master gain for engine
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.setValueAtTime(this.isMuted ? 0 : this.engineVolume * this.masterVolume * 0.35, t);

    // Filter to simulate exhaust rumble and body resonance
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.setValueAtTime(260, t);
    this.engineFilter.Q.setValueAtTime(3.5, t);

    // Primary engine cylinder oscillator (sawtooth for combustion pulse)
    this.engineOsc1 = this.ctx.createOscillator();
    this.engineOsc1.type = this.vehicleType === 'scooter_ev' ? 'sine' : 'sawtooth';
    this.engineOsc1.frequency.setValueAtTime(45 * this.currentPitchMultiplier, t);

    // Secondary oscillator for mechanical valve chatter / rumble
    this.engineOsc2 = this.ctx.createOscillator();
    this.engineOsc2.type = this.vehicleType === 'scooter_ev' ? 'triangle' : 'square';
    this.engineOsc2.frequency.setValueAtTime(90 * this.currentPitchMultiplier, t);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(this.vehicleType === 'scooter_ev' ? 0.2 : 0.4, t);

    this.engineOsc1.connect(this.engineFilter);
    this.engineOsc2.connect(subGain);
    subGain.connect(this.engineFilter);

    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);

    this.engineOsc1.start();
    this.engineOsc2.start();
    this.engineRunning = true;
  }

  updateEngine(normalizedSpeed, isAccelerating, isBraking) {
    if (!this.engineRunning || !this.ctx || this.isMuted) return;

    // Smooth RPM response
    const targetRPM = Math.max(0.15, Math.min(1.0, normalizedSpeed + (isAccelerating ? 0.15 : 0) - (isBraking ? 0.08 : 0)));
    this.currentRPM += (targetRPM - this.currentRPM) * 0.1;

    const t = this.ctx.currentTime;
    let baseFreq = 42;
    let maxFreq = 160;

    if (this.vehicleType === 'motorcycle') {
      baseFreq = 34; // Deep thumper
      maxFreq = 130;
    } else if (this.vehicleType === 'scooter_ev') {
      baseFreq = 220; // High pitch EV motor whine
      maxFreq = 580;
    }

    const freq = (baseFreq + (maxFreq - baseFreq) * this.currentRPM) * this.currentPitchMultiplier;
    this.engineOsc1.frequency.setTargetAtTime(freq, t, 0.05);
    this.engineOsc2.frequency.setTargetAtTime(freq * (this.vehicleType === 'scooter_ev' ? 1.5 : 2.02), t, 0.05);

    // Dynamic filter opens as throttle increases
    const filterFreq = 180 + this.currentRPM * 700;
    this.engineFilter.frequency.setTargetAtTime(filterFreq, t, 0.08);
  }

  stopEngine() {
    if (!this.engineRunning) return;
    try {
      if (this.engineOsc1) this.engineOsc1.stop();
      if (this.engineOsc2) this.engineOsc2.stop();
      if (this.engineGain) this.engineGain.disconnect();
    } catch (e) {
      // safe cleanup
    }
    this.engineRunning = false;
  }

  // ==========================================
  // PROCEDURAL SOUND EFFECTS (SFX)
  // ==========================================

  // Auto Horn / Scooter Horn (Double tone)
  playHorn(isAuto = false) {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const dur = isAuto ? 0.35 : 0.22;
    const f1 = isAuto ? 466 : 587; // Bb4 vs D5
    const f2 = isAuto ? 523 : 659; // C5 vs E5

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(f1, t);
    osc2.frequency.setValueAtTime(f2, t);

    // Vibrato
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(24, t);
    lfoGain.gain.setValueAtTime(12, t);
    lfo.connect(osc1.frequency);
    lfo.connect(osc2.frequency);
    lfo.start();

    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(this.sfxVolume * this.masterVolume * 0.45, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur);
    osc2.stop(t + dur);
    lfo.stop(t + dur);
  }

  // Coin Collection Chime
  playCoin() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const notes = [987.77, 1318.51]; // B5 -> E6 arpeggio

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startT = t + idx * 0.06;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startT);

      gain.gain.setValueAtTime(0.001, startT);
      gain.gain.linearRampToValueAtTime(this.sfxVolume * this.masterVolume * 0.35, startT + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, startT + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startT);
      osc.stop(startT + 0.25);
    });
  }

  // Food Parcel Pickup Sound
  playParcelPickup() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5 -> E5 -> G5 -> C6

    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startT = t + idx * 0.08;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startT);

      gain.gain.setValueAtTime(0.01, startT);
      gain.gain.linearRampToValueAtTime(this.sfxVolume * this.masterVolume * 0.4, startT + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startT + 0.35);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startT);
      osc.stop(startT + 0.35);
    });
  }

  // Customer Delivery Success Fanfare
  playDeliverySuccess() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    // Joyful Tamil-cinema style celebration fanfare: G4 -> C5 -> E5 -> G5 (held)
    const melody = [
      { f: 392.00, d: 0.12, wait: 0.00 },
      { f: 523.25, d: 0.12, wait: 0.12 },
      { f: 659.25, d: 0.15, wait: 0.24 },
      { f: 783.99, d: 0.45, wait: 0.38 },
      { f: 1046.50, d: 0.65, wait: 0.52 }
    ];

    melody.forEach((note) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const noteStart = t + note.wait;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(note.f, noteStart);

      gain.gain.setValueAtTime(0.001, noteStart);
      gain.gain.linearRampToValueAtTime(this.sfxVolume * this.masterVolume * 0.45, noteStart + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, noteStart + note.d);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(noteStart);
      osc.stop(noteStart + note.d);
    });
  }

  // Crash / Collision Thump
  playCrash() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;

    // Noise burst
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'lowpass';
    noiseFilter.frequency.setValueAtTime(600, t);
    noiseFilter.frequency.exponentialRampToValueAtTime(60, t + 0.3);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(this.sfxVolume * this.masterVolume * 0.6, t);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    // Deep sub-bass thump
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.frequency.setValueAtTime(140, t);
    subOsc.frequency.exponentialRampToValueAtTime(30, t + 0.35);

    subGain.gain.setValueAtTime(this.sfxVolume * this.masterVolume * 0.7, t);
    subGain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);

    subOsc.connect(subGain);
    subGain.connect(this.ctx.destination);

    noise.start(t);
    subOsc.start(t);
    subOsc.stop(t + 0.35);
  }

  playThunder() {
    this.ensureContext();
    if (!this.ctx || this.isMuted || this.sfxVolume === 0) return;

    const t = this.ctx.currentTime;
    const duration = 1.8;
    const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * duration, this.ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = Math.random() * 2 - 1;
    }

    const rumble = this.ctx.createBufferSource();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    rumble.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(180, t);
    filter.frequency.exponentialRampToValueAtTime(45, t + duration);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(this.sfxVolume * this.masterVolume * 0.32, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    rumble.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    rumble.start(t);
    rumble.stop(t + duration);
  }

  // Power-up Activation (Whoosh + Shimmer)
  playPowerUp() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.3);

    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(this.sfxVolume * this.masterVolume * 0.4, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.4);
  }

  // Jump Swoosh (Pothole jump)
  playJump() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(450, t + 0.15);

    gain.gain.setValueAtTime(0.01, t);
    gain.gain.linearRampToValueAtTime(this.sfxVolume * this.masterVolume * 0.3, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.22);
  }

  // UI Button Click / Tap
  playClick() {
    this.ensureContext();
    if (!this.ctx || this.isMuted) return;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(700, t);
    osc.frequency.exponentialRampToValueAtTime(350, t + 0.05);

    gain.gain.setValueAtTime(this.sfxVolume * this.masterVolume * 0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(t);
    osc.stop(t + 0.05);
  }

  // Festival Melody (Nadaswaram style celebration tune in background)
  startFestivalMusic() {
    if (this.festivalMusicActive) return;
    this.festivalMusicActive = true;
    let step = 0;
    // Raga Mohanam notes: C4, D4, E4, G4, A4, C5
    const ragaNotes = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00];

    this.festivalTimer = setInterval(() => {
      if (!this.festivalMusicActive || this.isMuted || !this.ctx) return;
      const freq = ragaNotes[step % ragaNotes.length];
      step++;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);

      // Filter to simulate wooden nadaswaram reed
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq * 1.5, t);
      filter.Q.setValueAtTime(4.0, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(this.musicVolume * this.masterVolume * 0.12, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.22);
    }, 240);
  }

  stopFestivalMusic() {
    this.festivalMusicActive = false;
    if (this.festivalTimer) {
      clearInterval(this.festivalTimer);
      this.festivalTimer = null;
    }
  }
}

export const soundManager = new SoundManager();
