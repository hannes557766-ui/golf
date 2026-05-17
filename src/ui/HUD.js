export class HUD {
    constructor() {
        this.strokeElement = document.getElementById('stroke-count');
        this.aiStrokeElement = document.getElementById('ai-stroke-count');
        this.holeElement = document.getElementById('current-hole');
        this.turnIndicator = document.getElementById('turn-indicator');
        this.playerNameElem = document.getElementById('current-player-name');
    }

    updateStrokes(count, type = 'PLAYER') {
        if (type === 'PLAYER') {
            this.strokeElement.textContent = count;
        } else {
            if (this.aiStrokeElement) this.aiStrokeElement.textContent = count;
        }
    }

    updateHole(count) {
        this.holeElement.textContent = count;
    }

    updateTurn(player, isVsAi) {
        if (!isVsAi) {
            this.turnIndicator.classList.add('hidden');
            return;
        }

        this.turnIndicator.classList.remove('hidden');
        this.playerNameElem.textContent = player === 'PLAYER' ? 'Du' : 'KI';
        this.playerNameElem.style.color = player === 'PLAYER' ? '#00ff88' : '#ff3366';
    }

    show() {
        document.getElementById('hud').classList.remove('hidden');
    }

    hide() {
        document.getElementById('hud').classList.add('hidden');
    }
}
