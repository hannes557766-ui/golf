import { db, collection, addDoc, getDocs, query, orderBy, limit, where } from '../firebase.js';
import { serverTimestamp } from "firebase/firestore";

export { where }; // Re-export for use if needed

export class GameManager {
    constructor() {
        this.currentLevel = 1;
        this.strokeCount = 0;
        this.gameState = 'MENU'; // MENU, LEVEL_SELECT, PLAYING, WON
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
        this.strokeCount++;
        const strokeElem = document.getElementById('stroke-count');
        if (strokeElem) strokeElem.textContent = this.strokeCount;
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
        this.currentLevel = level;
        this.gameState = 'PLAYING';

        const strokeElem = document.getElementById('stroke-count');
        const holeElem = document.getElementById('current-hole');
        if (strokeElem) strokeElem.textContent = this.strokeCount;
        if (holeElem) holeElem.textContent = this.currentLevel;
    }
}
