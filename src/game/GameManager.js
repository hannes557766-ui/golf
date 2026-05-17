import { db, collection, addDoc, getDocs, query, orderBy, limit } from '../firebase.js';

export class GameManager {
    constructor() {
        this.holeCount = 1;
        this.strokeCount = 0;
        this.gameState = 'MENU'; // MENU, PLAYING, WON
        this.isBallMoving = false;
    }

    async saveHighscore(playerName, strokes) {
        try {
            await addDoc(collection(db, "highscores"), {
                name: playerName,
                strokes: strokes,
                date: new Date()
            });
        } catch (e) {
            console.error("Error adding document: ", e);
        }
    }

    async getHighscores() {
        const q = query(collection(db, "highscores"), orderBy("strokes", "asc"), limit(10));
        const querySnapshot = await getDocs(q);
        const scores = [];
        querySnapshot.forEach((doc) => {
            scores.push(doc.data());
        });
        return scores;
    }

    incrementStrokes() {
        this.strokeCount++;
        document.getElementById('stroke-count').textContent = this.strokeCount;
    }

    checkWin(ballPosition, holePosition) {
        const dist = ballPosition.distanceTo(holePosition);
        if (dist < 0.3) {
            this.gameState = 'WON';
            return true;
        }
        return false;
    }

    reset() {
        this.strokeCount = 0;
        this.holeCount = 1;
        document.getElementById('stroke-count').textContent = this.strokeCount;
        document.getElementById('current-hole').textContent = this.holeCount;
    }
}
