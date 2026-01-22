import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyC4eHdNhk_wPxgDtDIB14D6HdWMCtxNmiA",
  authDomain: "ar-physio-app.firebaseapp.com",
  projectId: "ar-physio-app",
  storageBucket: "ar-physio-app.firebasestorage.app",
  messagingSenderId: "722996099602",
  appId: "1:722996099602:web:398a0f565bec8c1cbb76cb",
  measurementId: "G-W4QRGDPC1M"
};

// Initialize Firebase App
// This check prevents "Firebase App named '[DEFAULT]' already exists" errors during hot reloads
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Auth (Standard initialization for maximum compatibility)
const auth = getAuth(app);

// Initialize Firestore (If you are using the database)
const db = getFirestore(app);

export { app, auth, db };