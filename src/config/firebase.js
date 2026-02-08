// ============================================
// CONFIGURACIÓN FIREBASE - SINCRO APP
// ============================================
// Las credenciales se cargan desde variables de entorno
// para mayor seguridad. Ver archivo .env

import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuración usando variables de entorno (más seguro)
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyBpgxblwEXkDmlN1KLy7QNSGhxCbq7FgOI",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "my-partner-71349.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "my-partner-71349",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "my-partner-71349.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "271432027400",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:271432027400:web:b2ddd294074a2a0af8f0bd",
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-GWY5T3MH92"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Auth con persistencia en AsyncStorage (para React Native)
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Firestore Database
export const db = getFirestore(app);

export default app;
