// lib/firebase.ts
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyC4eHdNhk_wPxgDtDIB14D6HdWMCtxNmiA",
  authDomain: "ar-physio-app.firebaseapp.com",
  projectId: "ar-physio-app",
  storageBucket: "ar-physio-app.firebasestorage.app",
  messagingSenderId: "722996099602",
  appId: "1:722996099602:web:398a0f565bec8c1cbb76cb",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

let _auth: ReturnType<typeof initializeAuth> | null = null;

export function getFirebaseAuth() {
  if (!_auth) {
    _auth = initializeAuth(app, {
      persistence: getReactNativePersistence(ReactNativeAsyncStorage),
    });
  }
  return _auth;
}

export const db = getFirestore(app);
export { app };