export class Settings {
    constructor(audioManager, scene) {
        this.audioManager = audioManager;
        this.scene = scene;
        this.config = {
            musicVolume: 0.5,
            sfxVolume: 0.7,
            quality: 'medium',
            shadows: true,
            aiDifficulty: 'MEDIUM'
        };
        this.loadSettings();
        this.init();
    }

    loadSettings() {
        const saved = localStorage.getItem('golf_settings');
        if (saved) {
            this.config = { ...this.config, ...JSON.parse(saved) };
        }
        this.applySettings();
    }

    saveSettings() {
        localStorage.setItem('golf_settings', JSON.stringify(this.config));
    }

    applySettings() {
        // Audio
        this.audioManager.setMusicVolume(this.config.musicVolume);
        this.audioManager.setSFXVolume(this.config.sfxVolume);

        // Graphics
        this.scene.setQuality(this.config.quality);
        this.scene.toggleShadows(this.config.shadows);

        // Update UI elements to match config
        const musicSlider = document.getElementById('music-volume');
        const sfxSlider = document.getElementById('sfx-volume');
        const qualitySelect = document.getElementById('graphics-quality');
        const shadowsToggle = document.getElementById('shadows-toggle');
        const diffBtns = document.querySelectorAll('.diff-btn');

        if (musicSlider) musicSlider.value = this.config.musicVolume;
        if (sfxSlider) sfxSlider.value = this.config.sfxVolume;
        if (qualitySelect) qualitySelect.value = this.config.quality;
        if (shadowsToggle) shadowsToggle.checked = this.config.shadows;

        diffBtns.forEach(btn => {
            if (btn.dataset.diff === this.config.aiDifficulty) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    init() {
        const musicSlider = document.getElementById('music-volume');
        const sfxSlider = document.getElementById('sfx-volume');
        const qualitySelect = document.getElementById('graphics-quality');
        const shadowsToggle = document.getElementById('shadows-toggle');
        const diffBtns = document.querySelectorAll('.diff-btn');
        const backBtn = document.getElementById('settings-back-btn');

        diffBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.config.aiDifficulty = btn.dataset.diff;
                diffBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        musicSlider?.addEventListener('input', (e) => {
            this.config.musicVolume = parseFloat(e.target.value);
            this.audioManager.setMusicVolume(this.config.musicVolume);
        });

        sfxSlider?.addEventListener('input', (e) => {
            this.config.sfxVolume = parseFloat(e.target.value);
            this.audioManager.setSFXVolume(this.config.sfxVolume);
        });

        qualitySelect?.addEventListener('change', (e) => {
            this.config.quality = e.target.value;
            this.scene.setQuality(this.config.quality);
        });

        shadowsToggle?.addEventListener('change', (e) => {
            this.config.shadows = e.target.checked;
            this.scene.toggleShadows(this.config.shadows);
        });

        backBtn?.addEventListener('click', () => {
            this.saveSettings();
            document.getElementById('settings-menu').classList.remove('active');
            document.getElementById('settings-menu').classList.add('hidden');
            document.getElementById('main-menu').classList.add('active');
            document.getElementById('main-menu').classList.remove('hidden');
        });
    }
}
