import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSy_fake_placeholder_key",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "liminal-dashmap.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "liminal-dashmap",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "liminal-dashmap.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
