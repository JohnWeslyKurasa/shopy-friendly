import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInWithPopup 
} from "firebase/auth";
import { 
  getFirestore, 
  enableIndexedDbPersistence 
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyA1LtN22R3DM-m7TI0IfRxSrcWM2BAKFIY",
  authDomain: "shopy-friendly.firebaseapp.com",
  projectId: "shopy-friendly",
  storageBucket: "shopy-friendly.firebasestorage.app",
  messagingSenderId: "473919078232",
  appId: "1:473919078232:web:09db296631a7b80d196f2d",
  measurementId: "G-477J6XBZNF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

// Enable offline persistence for Firestore
try {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn("Firestore persistence failed: Multiple tabs open.");
    } else if (err.code === 'unimplemented') {
      console.warn("Firestore persistence is not supported in this browser.");
    }
  });
} catch (e) {
  console.error("Could not enable offline persistence", e);
}

export { app, auth, db, storage, googleProvider };
