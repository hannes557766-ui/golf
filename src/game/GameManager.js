import { db, collection, addDoc, getDocs, query, orderBy, limit, where } from '../firebase.js';
import { serverTimestamp } from "firebase/firestore";

export { where }; // Re-export for use if needed

export class GameManager {
    constructor() {
        this.currentLevel = 1;
        this.strokeCount = 0;
        this.aiStrokeCount = 0;
        this.gameState = 'MENU'; // MENU, LEVEL_SELECT, PLAYING, WON
        this.gameMode = 'SINGLE'; // SINGLE, VS_AI
        this.currentPlayer = 'PLAYER'; // PLAYER, AI
        this.aiDifficulty = 'MEDIUM';
        this.isBallMoving = false;
        this.playerName = localStorage.getItem('golf_playerName') || '';
    }

    async saveHighscore(playerName, strokes, levelId) {
        this.playerName = playerName;
        localStorage.setItem('golf_playerName', playerName);

        try {
            await addDoc(collection(db, "highscores"), {
                name: playerName,
                strokes: strokes,
                level: levelId,
                timestamp: serverTimestamp()
            });
            console.log("Highscore gespeichert!");
        } catch (e) {
            console.error("Fehler beim Speichern des Highscores: ", e);
        }
    }

    async getHighscores(levelId = 1) {
        try {
            const hRef = collection(db, "highscores");
            const q = query(
                hRef,
                where("level", "==", levelId),
                orderBy("strokes", "asc"),
                limit(10)
            );

            const querySnapshot = await getDocs(q);
            const scores = [];
            querySnapshot.forEach((doc) => {
                scores.push(doc.data());
            });
            return scores;
        } catch (e) {
            console.error("Fehler beim Laden der Highscores: ", e);
            return [];
        }
    }

    incrementStrokes() {
        if (this.currentPlayer === 'PLAYER') {
            this.strokeCount++;
            const strokeElem = document.getElementById('stroke-count');
            if (strokeElem) strokeElem.textContent = this.strokeCount;
        } else {
            this.aiStrokeCount++;
            const aiStrokeElem = document.getElementById('ai-stroke-count');
            if (aiStrokeElem) aiStrokeElem.textContent = this.aiStrokeCount;
        }
    }

    checkWin(ballPosition, holePosition) {
        const dist = ballPosition.distanceTo(holePosition);
        if (dist < 0.35) {
            this.gameState = 'WON';
            return true;
        }
        return false;
    }

    reset(level = 1) {
        this.strokeCount = 0;
        this.aiStrokeCount = 0;
        this.currentLevel = level;
        this.gameState = 'PLAYING';
        this.currentPlayer = 'PLAYER';

        const strokeElem = document.getElementById('stroke-count');
        const aiStrokeElem = document.getElementById('ai-stroke-count');
        const holeElem = document.getElementById('current-hole');

        if (strokeElem) strokeElem.textContent = this.strokeCount;
        if (aiStrokeElem) aiStrokeElem.textContent = this.aiStrokeCount;
        if (holeElem) holeElem.textContent = this.currentLevel;

        if (this.gameMode === 'VS_AI') {
            document.querySelector('.hud-ai')?.classList.remove('hidden');
        } else {
            document.querySelector('.hud-ai')?.classList.add('hidden');
        }
    }

    switchPlayer() {
        if (this.gameMode === 'SINGLE') return 'PLAYER';
        this.currentPlayer = this.currentPlayer === 'PLAYER' ? 'AI' : 'PLAYER';
        return this.currentPlayer;
    }
}
