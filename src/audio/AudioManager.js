import * as THREE from 'three';

export class AudioManager {
    constructor(camera) {
        this.listener = new THREE.AudioListener();
        camera.add(this.listener);

        this.musicVolume = 0.5;
        this.sfxVolume = 0.7;
        this.isInitialized = false;

        this.ctx = THREE.AudioContext.getContext();
    }

    init() {
        if (this.isInitialized) return;
        this.isInitialized = true;
        this.startAmbience();
    }

    setMusicVolume(value) {
        this.musicVolume = value;
        if (this.ambienceGain) {
            this.ambienceGain.gain.setTargetAtTime(value * 0.2, this.ctx.currentTime, 0.1);
        }
    }

    setSFXVolume(value) {
        this.sfxVolume = value;
    }

    // Procedural Hit Sound
    playHitSound(force = 1) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(150 + force * 100, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.1);

        gain.gain.setValueAtTime(this.sfxVolume * force, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }

    // Procedural Cup Sound
    playCupSound() {
        const duration = 0.5;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(400, this.ctx.currentTime + duration);

        gain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    // Procedural Ambience (Wind/Hum)
    startAmbience() {
        const noiseSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, noiseSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);

        for (let i = 0; i < noiseSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 400;
        filter.Q.value = 10;

        this.ambienceGain = this.ctx.createGain();
        this.ambienceGain.gain.value = this.musicVolume * 0.2;

        noise.connect(filter);
        filter.connect(this.ambienceGain);
        this.ambienceGain.connect(this.ctx.destination);

        noise.start();
    }

    // Generic tone for feedback
    playTone(freq, type = 'sine', duration = 0.1) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(this.sfxVolume * 0.5, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }
}
