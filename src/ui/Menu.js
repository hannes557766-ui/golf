export class Menu {
    constructor(callbacks) {
        this.callbacks = callbacks;
        this.init();
    }

    init() {
        // Start Button
        document.getElementById('start-btn').addEventListener('click', () => {
            this.hideAll();
            this.callbacks.onStart('SINGLE');
        });

        // VS AI Button
        document.getElementById('vs-ai-btn').addEventListener('click', () => {
            this.hideAll();
            this.callbacks.onStart('VS_AI');
        });

        // Level Select
        document.getElementById('level-select-btn').addEventListener('click', () => {
            this.hideAll();
            document.getElementById('level-menu').classList.remove('hidden');
            document.getElementById('level-menu').classList.add('active');
        });

        document.querySelectorAll('.level-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const level = parseInt(btn.dataset.level);
                this.hideAll();
                this.callbacks.onLevelSelect(level);
            });
        });

        document.getElementById('level-back-btn').addEventListener('click', () => {
            this.showMainMenu();
        });

        // Settings
        document.getElementById('settings-btn').addEventListener('click', () => {
            this.hideAll();
            document.getElementById('settings-menu').classList.remove('hidden');
            document.getElementById('settings-menu').classList.add('active');
        });

        // Highscores
        document.getElementById('highscore-btn').addEventListener('click', async () => {
            this.hideAll();
            document.getElementById('highscore-board').classList.remove('hidden');
            document.getElementById('highscore-board').classList.add('active');
            await this.updateHighscores(1);
        });

        document.getElementById('highscore-back-btn').addEventListener('click', () => {
            this.showMainMenu();
        });

        // Win Screen Buttons
        document.getElementById('menu-btn').addEventListener('click', () => {
            this.hideAll();
            this.showMainMenu();
        });

        document.getElementById('next-level-btn').addEventListener('click', () => {
            this.hideAll();
            const nextLevel = (this.currentLevel % 3) + 1; // Loop through 3 levels
            this.callbacks.onLevelSelect(nextLevel);
        });
    }

    hideAll() {
        const overlays = document.querySelectorAll('.overlay');
        overlays.forEach(o => {
            o.classList.remove('active');
            o.classList.add('hidden');
        });
    }

    showMainMenu() {
        this.hideAll();
        document.getElementById('main-menu').classList.remove('hidden');
        document.getElementById('main-menu').classList.add('active');
    }

    async updateHighscores(level) {
        const list = document.getElementById('highscore-list');
        list.innerHTML = '<div class="loading-spinner">Lade Bestenliste...</div>';
        const scores = await this.callbacks.getHighscores(level);

        if (scores.length === 0) {
            list.innerHTML = '<div class="loading-spinner">Keine Einträge für dieses Level</div>';
            return;
        }

        list.innerHTML = scores.map((s, i) => `
            <div style="display: flex; justify-content: space-between; padding: 12px; border-bottom: 1px solid rgba(255,255,255,0.1); background: rgba(255,255,255,0.02); margin-bottom: 4px; border-radius: 4px;">
                <span style="font-weight: bold;">${i + 1}. ${s.name}</span>
                <span style="color: #00ff88;">${s.strokes} Schläge</span>
            </div>
        `).join('');
    }

    showWinScreen(strokes, level) {
        this.currentLevel = level;
        this.hideAll();
        const winScreen = document.getElementById('win-screen');
        winScreen.classList.remove('hidden');
        winScreen.classList.add('active');

        document.getElementById('final-strokes').textContent = strokes;
        const nameInput = document.getElementById('player-name');
        nameInput.value = localStorage.getItem('golf_playerName') || '';

        const saveBtn = document.getElementById('save-score-btn');
        const newSaveBtn = saveBtn.cloneNode(true);
        saveBtn.parentNode.replaceChild(newSaveBtn, saveBtn);

        newSaveBtn.addEventListener('click', async () => {
            const name = nameInput.value || 'Unbekannt';
            newSaveBtn.disabled = true;
            newSaveBtn.textContent = 'SPEICHERT...';
            await this.callbacks.onSaveScore(name, strokes, level);
            newSaveBtn.textContent = 'GESPEICHERT!';
            setTimeout(() => {
                this.showMainMenu();
            }, 1000);
        });
    }
}
