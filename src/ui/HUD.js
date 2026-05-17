export class HUD {
    constructor() {
        this.strokeElement = document.getElementById('stroke-count');
        this.holeElement = document.getElementById('current-hole');
    }

    updateStrokes(count) {
        this.strokeElement.textContent = count;
    }

    updateHole(count) {
        this.holeElement.textContent = count;
    }

    show() {
        document.getElementById('hud').classList.remove('hidden');
    }

    hide() {
        document.getElementById('hud').classList.add('hidden');
    }
}
