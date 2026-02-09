
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  GithubAuthProvider, 
  OAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

/**
 * Firebase configuration
 * Using process.env.API_KEY as the primary credential for initialization.
 */
const firebaseConfig = {
  apiKey: process.env.API_KEY,
  authDomain: "exam-command-ai.firebaseapp.com",
  projectId: "exam-command-ai",
  storageBucket: "exam-command-ai.appspot.com",
  messagingSenderId: "100000000000",
  appId: "1:100000000000:web:examcommandai"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();
export const githubProvider = new GithubAuthProvider();
export const appleProvider = new OAuthProvider('apple.com');

export { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc
};
