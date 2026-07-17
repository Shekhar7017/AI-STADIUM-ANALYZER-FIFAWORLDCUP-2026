import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider, isFirebaseConfigured } from "@/services/firebase";

export const ROLES = [
  { id: "fan", name: "Fan", tagline: "Enjoy the match" },
  { id: "organizer", name: "Organizer", tagline: "Command the tournament" },
  { id: "volunteer", name: "Volunteer", tagline: "Guide & assist" },
  { id: "staff", name: "Venue Staff", tagline: "Operate the venue" },
];

const AuthContext = createContext(null);

async function loadOrCreateProfile(fbUser, fallbackRole = "fan", fallbackName = null) {
  if (!db) return { role: fallbackRole, name: fallbackName || fbUser.displayName || "Guest" };
  const ref = doc(db, "users", fbUser.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data();
  const profile = {
    uid: fbUser.uid,
    email: fbUser.email,
    name: fallbackName || fbUser.displayName || (fbUser.email ? fbUser.email.split("@")[0] : "Guest"),
    role: fallbackRole,
    photoURL: fbUser.photoURL || null,
    createdAt: serverTimestamp(),
  };
  await setDoc(ref, profile);
  return profile;
}

export function AuthProvider({ children }) {
  const [fbUser, setFbUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) { setLoading(false); return; }
    const unsub = onAuthStateChanged(auth, async (u) => {
      setFbUser(u);
      if (u) {
        try { setProfile(await loadOrCreateProfile(u)); }
        catch (e) { console.error("Load profile failed", e); setProfile({ role: "fan", name: u.displayName || "Guest" }); }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const signInWithGoogle = useCallback(async (desiredRole = "fan") => {
    const res = await signInWithPopup(auth, googleProvider);
    setProfile(await loadOrCreateProfile(res.user, desiredRole));
    return res.user;
  }, []);

  const signInWithEmail = useCallback(async (email, password) => {
    const res = await signInWithEmailAndPassword(auth, email, password);
    setProfile(await loadOrCreateProfile(res.user));
    return res.user;
  }, []);

  const signUpWithEmail = useCallback(async (email, password, name, role = "fan") => {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    if (name) await updateProfile(res.user, { displayName: name });
    setProfile(await loadOrCreateProfile(res.user, role, name));
    return res.user;
  }, []);

  const updateRole = useCallback(async (role) => {
    if (!fbUser || !db) return;
    const ref = doc(db, "users", fbUser.uid);
    await setDoc(ref, { role }, { merge: true });
    setProfile((p) => ({ ...(p || {}), role }));
  }, [fbUser]);

  const signOut = useCallback(async () => {
    if (auth) await fbSignOut(auth);
    setProfile(null);
  }, []);

  // Shape kept backward-compatible with the old context: `user` = { id, name, role }
  const user = useMemo(() => {
    if (!fbUser || !profile) return null;
    return {
      id: fbUser.uid,
      name: profile.name || fbUser.displayName || "Guest",
      role: profile.role || "fan",
      email: fbUser.email,
      photoURL: profile.photoURL || fbUser.photoURL,
    };
  }, [fbUser, profile]);

  const value = useMemo(() => ({
    user, loading,
    signInWithGoogle, signInWithEmail, signUpWithEmail, signOut, updateRole,
    firebaseReady: isFirebaseConfigured,
  }), [user, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, signOut, updateRole]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
