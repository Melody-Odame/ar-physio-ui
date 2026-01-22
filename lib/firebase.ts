import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyC4eHdNhk_wPxgDtDIB14D6HdWMCtxNmiA",
  authDomain: "ar-physio-app.firebaseapp.com",
  projectId: "ar-physio-app",
  storageBucket: "ar-physio-app.firebasestorage.app",
  messagingSenderId: "722996099602",
  appId: "1:722996099602:web:398a0f565bec8c1cbb76cb",
  measurementId: "G-W4QRGDPC1M"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);