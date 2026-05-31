import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// FIXED: Using namespace import to bypass strict module definition checks for auth
import * as FirebaseAuth from "firebase/auth";
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyC4eHdNhk_wPxgDtDIB14D6HdWMCtxNmiA",
  authDomain: "ar-physio-app.firebaseapp.com",
  projectId: "ar-physio-app",
  storageBucket: "ar-physio-app.firebasestorage.app",
  messagingSenderId: "722996099602",
  appId: "1:722996099602:web:398a0f565bec8c1cbb76cb",
};

// 1. Initialize App safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// 2. Initialize Auth safely using the instantiated namespace object cast to any
const auth = (FirebaseAuth as any).initializeAuth(app, {
  persistence: (FirebaseAuth as any).getReactNativePersistence(ReactNativeAsyncStorage),
});

// 3. Initialize Firestore
const db = getFirestore(app);

export { app, auth, db };