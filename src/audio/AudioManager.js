import * as THREE from 'three';

export class AudioManager {
    constructor(camera) {
        this.listener = new THREE.AudioListener();
        camera.add(this.listener);

        this.sounds = new Map();
        this.audioLoader = new THREE.AudioLoader();

        this.musicVolume = 0.5;
        this.sfxVolume = 0.5;

        this.bgMusic = null;
    }

    // Da ich keine echten Audio-Files habe, erstelle ich Logik, die später Files laden kann
    // In einer echten Umgebung würde man hier .mp3 laden
    loadSound(name, url, isMusic = false) {
        this.audioLoader.load(url, (buffer) => {
            const sound = isMusic ? new THREE.Audio(this.listener) : new THREE.PositionalAudio(this.listener);
            sound.setBuffer(buffer);
            sound.setVolume(isMusic ? this.musicVolume : this.sfxVolume);
            if (isMusic) {
                sound.setLoop(true);
                this.bgMusic = sound;
            }
            this.sounds.set(name, sound);
        });
    }

    playSound(name) {
        const sound = this.sounds.get(name);
        if (sound && !sound.isPlaying) {
            sound.play();
        }
    }

    setMusicVolume(value) {
        this.musicVolume = value;
        if (this.bgMusic) {
            this.bgMusic.setVolume(value);
        }
    }

    setSFXVolume(value) {
        this.sfxVolume = value;
        this.sounds.forEach((sound, name) => {
            if (sound !== this.bgMusic) {
                sound.setVolume(value);
            }
        });
    }

    // Synthetische Sounds für Feedback ohne Files
    playTone(freq, type = 'sine', duration = 0.1) {
        const ctx = THREE.AudioContext.getContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        gain.gain.setValueAtTime(this.sfxVolume, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + duration);
    }
}
