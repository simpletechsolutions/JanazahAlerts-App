import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { initializeApp } from "firebase/app";
import * as firebaseAuth from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { Platform } from "react-native";

// Web config, not a secret (it ships in the web build); Firestore rules do the protecting.
const app = initializeApp({
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
});

// getReactNativePersistence only exists in Firebase's react-native build, which Metro picks on native;
// the default TypeScript types don't list it.
const rnPersistence = (firebaseAuth as unknown as {
  getReactNativePersistence?: (s: typeof AsyncStorage) => firebaseAuth.Persistence;
}).getReactNativePersistence;

export const auth =
  Platform.OS === "web" || !rnPersistence
    ? firebaseAuth.getAuth(app)
    : firebaseAuth.initializeAuth(app, { persistence: rnPersistence(AsyncStorage) });
export const db = getFirestore(app);

// Dev only (`.env.development`): talk to the local emulators on the machine running Metro.
export const usingEmulator = process.env.EXPO_PUBLIC_USE_EMULATOR === "1";
if (usingEmulator) {
  const host =
    Platform.OS === "web" ? window.location.hostname : Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
  firebaseAuth.connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, host, 8080);
}

// Emulator + web only: lets browser tests sign in from the console, e.g. `await __devSignIn("admin@test.local")`.
if (usingEmulator && Platform.OS === "web") {
  (window as unknown as Record<string, unknown>).__devSignIn = (email: string, password = "password123") =>
    firebaseAuth.signInWithEmailAndPassword(auth, email, password);
  (window as unknown as Record<string, unknown>).__devSignOut = () => firebaseAuth.signOut(auth);
}
