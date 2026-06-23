// lib/firebaseAuth.ts
import * as FirebaseAuth from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { app } from "./firebase"; 

let cachedAuth: any = null;

export function getAppAuth() {
  // If it's already configured, return it instantly
  if (cachedAuth) return cachedAuth;

  try {
    // Attempt to get an existing initialized Auth instance
    cachedAuth = (FirebaseAuth as any).getAuth(app);
  } catch (error) {
    // If none exists, initialize it safely with persistence
    cachedAuth = (FirebaseAuth as any).initializeAuth(app, {
      persistence: (FirebaseAuth as any).getReactNativePersistence(AsyncStorage),
    });
  }

  return cachedAuth;
}