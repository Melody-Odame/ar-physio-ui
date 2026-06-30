// lib/firebase.ts
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export function getFirebaseAuth() {
  return auth();
}

export const db = firestore();