export class Menu {
    constructor(callbacks) {
        this.callbacks = callbacks;
        this.init();
    }

    init() {
        document.getElementById('start-btn').addEventListener('click', () => {
            document.getElementById('main-menu').classList.add('hidden');
            document.getElementById('hud').classList.remove('hidden');
            this.callbacks.onStart();
        });

        document.getElementById('settings-btn').addEventListener('click', () => {
            document.getElementById('main-menu').classList.add('hidden');
            document.getElementById('settings-menu').classList.remove('hidden');
        });

        document.getElementById('highscore-btn').addEventListener('click', async () => {
            document.getElementById('main-menu').classList.add('hidden');
            document.getElementById('highscore-board').classList.remove('hidden');
            await this.updateHighscores();
        });

        document.getElementById('highscore-back-btn').addEventListener('click', () => {
            document.getElementById('highscore-board').classList.add('hidden');
            document.getElementById('main-menu').classList.remove('hidden');
        });
    }

    async updateHighscores() {
        const list = document.getElementById('highscore-list');
        list.innerHTML = 'Lade...';
        const scores = await this.callbacks.getHighscores();
        list.innerHTML = scores.map((s, i) => `
            <div style="display: flex; justify-content: space-between; margin: 10px 0; border-bottom: 1px solid #444;">
                <span>${i+1}. ${s.name}</span>
                <span>${s.strokes} Schläge</span>
            </div>
        `).join('') || 'Keine Einträge';
    }

    showWinScreen(strokes, onRestart) {
        const winDiv = document.createElement('div');
        winDiv.className = 'overlay';
        winDiv.innerHTML = `
            <h2>Gewonnen!</h2>
            <p>Du hast ${strokes} Schläge gebraucht.</p>
            <input type="text" id="player-name" placeholder="Dein Name" style="padding: 10px; width: 80%; margin-bottom: 20px;">
            <button id="save-btn" class="primary-btn">Speichern & Neustart</button>
        `;
        document.getElementById('ui-container').appendChild(winDiv);

        document.getElementById('save-btn').addEventListener('click', async () => {
            const name = document.getElementById('player-name').value || 'Anonym';
            await this.callbacks.onSaveScore(name, strokes);
            winDiv.remove();
            onRestart();
        });
    }
}
