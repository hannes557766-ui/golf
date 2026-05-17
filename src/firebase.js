import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore, collection, addDoc, getDocs, query, orderBy, limit, where, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAvQj1WMuax97VgZUZiHc_p_ZyUWPdxrP4",
  authDomain: "golf-e58cb.firebaseapp.com",
  databaseURL: "https://golf-e58cb-default-rtdb.firebaseio.com",
  projectId: "golf-e58cb",
  storageBucket: "golf-e58cb.firebasestorage.app",
  messagingSenderId: "369915858371",
  appId: "1:369915858371:web:74c71f0edba2574b2f0176",
  measurementId: "G-J39DG5DVDC"
};

const app = initializeApp(firebaseConfig);
const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
const db = getFirestore(app);

export {
    app,
    analytics,
    db,
    collection,
    addDoc,
    getDocs,
    query,
    orderBy,
    limit,
    where,
    serverTimestamp
};
