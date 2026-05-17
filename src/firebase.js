import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getDatabase, ref, push, set, onValue, query, orderByChild, limitToFirst } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAvQj1WMuax97VgZUZiHc_p_ZyUWPdxrP4",
  authDomain: "golf-e58cb.firebaseapp.com",
  databaseURL: "https://golf-e58cb-default-rtdb.firebaseio.com",
  projectId: "golf-e58cb",
  storageBucket: "golf-e58cb.firebasestorage.app",
  messagingSenderId: "369915858371",
  appId: "1:369915858371:web:c1df17ff77a6c4422f0176",
  measurementId: "G-WJ5THZXXE3"
};

const app = initializeApp(firebaseConfig);
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
const db = getDatabase(app);

export { db, ref, push, set, onValue, query, orderByChild, limitToFirst };

export async function saveHighscore(playerName, score) {
    const highscoreRef = ref(db, 'highscores');
    const newHighscoreRef = push(highscoreRef);
    await set(newHighscoreRef, {
        playerName,
        score,
        timestamp: Date.now()
    });
}

export function getHighscores(callback) {
    const highscoreRef = query(ref(db, 'highscores'), orderByChild('score'), limitToFirst(10));
    onValue(highscoreRef, (snapshot) => {
        const data = snapshot.val();
        const scores = [];
        for (let id in data) {
            scores.push(data[id]);
        }
        // Sort ascending because in Golf, fewer strokes are better
        scores.sort((a, b) => a.score - b.score);
        callback(scores);
    });
}
