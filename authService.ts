import { app } from "../ar-physio-ui/lib/firebase"; // path to your firebase config file
import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";

let authInstance: any = null;

export const getFirebaseAuth = () => {
  if (authInstance) return authInstance;

  // Dynamically require the package only when this function is invoked
  const fbAuth: any = require("firebase/auth");
  
  try {
    // Check if it's already spun up internally
    authInstance = fbAuth.getAuth(app);
  } catch (e) {
    // If not, initialize it safely with persistence
    authInstance = fbAuth.initializeAuth(app, {
      persistence: fbAuth.getReactNativePersistence(ReactNativeAsyncStorage),
    });
  }

  return authInstance;
};