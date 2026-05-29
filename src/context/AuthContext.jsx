import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  signInWithPopup 
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db, googleProvider } from "../services/firebase";
import { isUsingMock, setForceMock } from "../services/db";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemo, setIsDemo] = useState(false);

  // Sync state with Firebase auth
  useEffect(() => {
    // Check if demo user is stored in localStorage
    const savedDemoUser = localStorage.getItem("smartshop_demo_user");
    if (savedDemoUser) {
      setCurrentUser(JSON.parse(savedDemoUser));
      setIsDemo(true);
      setLoading(false);
      setForceMock(true); // force mock database if demo user is logged in
      return;
    }

    try {
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        // Stop race condition: ignore callbacks if demo user session is active
        if (localStorage.getItem("smartshop_demo_user")) {
          return;
        }

        if (firebaseUser) {
          // Fetch user role from Firestore
          try {
            const userDocRef = doc(db, "users", firebaseUser.uid);
            const userDocSnap = await getDoc(userDocRef);
            
            if (userDocSnap.exists()) {
              const userData = userDocSnap.data();
              setCurrentUser({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || userData.displayName,
                role: userData.role || "customer",
                photoURL: firebaseUser.photoURL
              });
            } else {
              // Create user doc if it doesn't exist, default to customer
              const defaultUser = {
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                role: "customer",
                createdAt: new Date().toISOString()
              };
              await setDoc(userDocRef, defaultUser);
              setCurrentUser(defaultUser);
            }
            setIsDemo(false);
          } catch (err) {
            console.error("Firestore user role fetch error, using local defaults:", err);
            // Default to customer on firestore failure
            setCurrentUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
              role: "customer",
              photoURL: firebaseUser.photoURL
            });
            setIsDemo(true);
          }
        } else {
          setCurrentUser(null);
          setIsDemo(false);
        }
        setLoading(false);
      });

      return unsubscribe;
    } catch (e) {
      console.warn("Firebase Auth listener not active. Operating in Demo/Offline mode.");
      setLoading(false);
      setIsDemo(true);
    }
  }, []);

  // Signup with Email & Password
  const signup = async (email, password, displayName, role = "customer") => {
    setLoading(true);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const userDocRef = doc(db, "users", credential.user.uid);
      const profile = {
        uid: credential.user.uid,
        email,
        displayName,
        role,
        createdAt: new Date().toISOString()
      };
      await setDoc(userDocRef, profile);
      setCurrentUser(profile);
      setIsDemo(false);
      return profile;
    } catch (err) {
      console.error(err);
      if (err.code === "auth/configuration-not-found" || err.code === "auth/invalid-api-key" || err.code === "auth/network-request-failed") {
        console.warn("Firebase Auth disabled/offline. Falling back to Demo Sandbox session.");
        loginAsDemo(role);
        return;
      }
      setLoading(false);
      throw err;
    }
  };

  // Login with Email & Password
  const login = async (email, password) => {
    setLoading(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      // Auth change listener handles user population
      setIsDemo(false);
      return credential.user;
    } catch (err) {
      console.error(err);
      if (err.code === "auth/configuration-not-found" || err.code === "auth/invalid-api-key" || err.code === "auth/network-request-failed") {
        console.warn("Firebase Auth disabled/offline. Falling back to Demo Sandbox session.");
        const deducedRole = (email.includes("admin") || email.includes("shop") || email.includes("keeper") || email.includes("owner")) ? "admin" : "customer";
        loginAsDemo(deducedRole);
        return;
      }
      setLoading(false);
      throw err;
    }
  };

  // Google Login
  const loginWithGoogle = async (role = "customer") => {
    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const firebaseUser = credential.user;
      
      const userDocRef = doc(db, "users", firebaseUser.uid);
      const userDocSnap = await getDoc(userDocRef);
      
      let profile;
      if (userDocSnap.exists()) {
        profile = userDocSnap.data();
      } else {
        profile = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          role: role, // use role chosen during login/signup
          createdAt: new Date().toISOString()
        };
        await setDoc(userDocRef, profile);
      }
      
      setCurrentUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: profile.displayName,
        role: profile.role,
        photoURL: firebaseUser.photoURL
      });
      setIsDemo(false);
      return firebaseUser;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  // Demo login helper
  const loginAsDemo = (role) => {
    setLoading(true);
    const demoProfile = {
      uid: role === "admin" ? "demo_admin_uid" : "demo_customer_uid",
      email: role === "admin" ? "shopkeeper@smartshop.ai" : "customer@smartshop.ai",
      displayName: role === "admin" ? "Demo Shopkeeper" : "Demo Customer",
      role: role,
      isDemo: true
    };
    localStorage.setItem("smartshop_demo_user", JSON.stringify(demoProfile));
    setCurrentUser(demoProfile);
    setIsDemo(true);
    setForceMock(true); // ensure mock database gets updated
    setLoading(false);
  };

  // Logout
  const logout = async () => {
    setLoading(true);
    localStorage.removeItem("smartshop_demo_user");
    try {
      await signOut(auth);
    } catch (err) {
      console.warn("Firebase Auth signOut failed, clearing local sessions.");
    }
    setCurrentUser(null);
    setIsDemo(false);
    setLoading(false);
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, isDemo, signup, login, loginWithGoogle, loginAsDemo, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
