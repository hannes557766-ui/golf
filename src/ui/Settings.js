export class Settings {
    constructor(audioManager) {
        this.audioManager = audioManager;
        this.init();
    }

    init() {
        const musicSlider = document.getElementById('music-volume');
        const sfxSlider = document.getElementById('sfx-volume');
        const qualitySelect = document.getElementById('graphics-quality');
        const backBtn = document.getElementById('settings-back-btn');

        musicSlider.addEventListener('input', (e) => {
            this.audioManager.setMusicVolume(parseFloat(e.target.value));
        });

        sfxSlider.addEventListener('input', (e) => {
            this.audioManager.setSFXVolume(parseFloat(e.target.value));
        });

        qualitySelect.addEventListener('change', (e) => {
            console.log('Grafikqualität geändert auf:', e.target.value);
            // Hier könnte man Three.js Renderer-Einstellungen anpassen
        });

        backBtn.addEventListener('click', () => {
            document.getElementById('settings-menu').classList.add('hidden');
            document.getElementById('main-menu').classList.remove('hidden');
        });
    }
}
