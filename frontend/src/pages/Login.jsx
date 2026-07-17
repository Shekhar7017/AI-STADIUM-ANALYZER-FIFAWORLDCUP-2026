import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, ArrowRight, Mail, Lock, User, Loader2 } from "lucide-react";
import { useAuth, ROLES } from "@/context/AuthContext";
import { toast } from "sonner";

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden>
      <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.2-1.6 3.5-5.5 3.5-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 2.9 14.7 2 12 2 6.9 2 2.7 6.1 2.7 11.5S6.9 21 12 21c6.9 0 9.4-4.8 9.4-8.6 0-.6-.1-1-.2-1.5H12z"/>
    </svg>
  );
}

export default function Login() {
  const nav = useNavigate();
  const { signInWithGoogle, signInWithEmail, signUpWithEmail, firebaseReady } = useAuth();
  const [mode, setMode] = useState("signup"); // signup | signin
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("organizer");
  const [busy, setBusy] = useState(false);

  const onGoogle = async () => {
    if (!firebaseReady) { toast.error("Firebase not configured"); return; }
    try {
      setBusy(true);
      await signInWithGoogle(role);
      nav("/app");
    } catch (e) {
      console.error(e);
      const code = e?.code || "";
      let msg = e?.message || "Google sign-in failed";
      if (code === "auth/configuration-not-found") msg = "Google sign-in is not enabled in Firebase Console → Authentication → Sign-in method.";
      if (code === "auth/unauthorized-domain") msg = "Add this domain to Firebase Console → Authentication → Settings → Authorized domains.";
      if (code === "auth/popup-blocked") msg = "Popup blocked by browser. Please allow popups and try again.";
      toast.error(msg);
    } finally { setBusy(false); }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!firebaseReady) { toast.error("Firebase not configured"); return; }
    try {
      setBusy(true);
      if (mode === "signup") {
        await signUpWithEmail(email, password, name, role);
        toast.success("Welcome to StadiumAI!");
      } else {
        await signInWithEmail(email, password);
        toast.success("Welcome back!");
      }
      nav("/app");
    } catch (err) {
      console.error(err);
      const code = err?.code || "";
      let msg = err?.message?.replace("Firebase: ", "") || "Authentication failed";
      if (code === "auth/configuration-not-found" || code === "auth/operation-not-allowed") {
        msg = "Email/Password sign-in is not enabled in the Firebase Console. Go to Authentication → Sign-in method → Email/Password → Enable.";
      } else if (code === "auth/unauthorized-domain") {
        msg = "This domain isn't authorized. In Firebase Console → Authentication → Settings → Authorized domains, add your preview URL.";
      }
      toast.error(msg);
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass rounded-xl p-6" data-testid="login-card">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-md bg-gradient-to-br from-blue-500 to-rose-500 flex items-center justify-center">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <div className="font-display text-lg font-bold leading-none">StadiumAI</div>
            <div className="text-[10px] tracking-[0.2em] uppercase text-zinc-500">
              {mode === "signup" ? "Create your console" : "Enter the console"}
            </div>
          </div>
        </div>

        {/* Mode tabs */}
        <div className="flex mb-4 p-1 rounded-md bg-white/5 border border-white/10 text-xs">
          <button data-testid="tab-signup" onClick={() => setMode("signup")}
            className={`flex-1 py-1.5 rounded ${mode === "signup" ? "bg-white/10 text-white" : "text-zinc-400"}`}>
            Create account
          </button>
          <button data-testid="tab-signin" onClick={() => setMode("signin")}
            className={`flex-1 py-1.5 rounded ${mode === "signin" ? "bg-white/10 text-white" : "text-zinc-400"}`}>
            Sign in
          </button>
        </div>

        {/* Google */}
        <button onClick={onGoogle} disabled={busy} data-testid="google-signin"
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-white text-black text-sm font-medium hover:bg-zinc-100 disabled:opacity-60">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <GoogleGlyph />}
          Continue with Google
        </button>

        <div className="flex items-center gap-3 my-4 text-[10px] uppercase tracking-widest text-zinc-500">
          <div className="flex-1 h-px bg-white/10" /> or {mode === "signup" ? "sign up" : "sign in"} with email <div className="flex-1 h-px bg-white/10" />
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          {mode === "signup" && (
            <div className="relative">
              <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input value={name} onChange={(e) => setName(e.target.value)} data-testid="signup-name"
                placeholder="Your name" required
                className="w-full pl-9 bg-white/5 border border-white/10 rounded-md px-3 py-2.5 outline-none focus:border-blue-400 text-sm" />
            </div>
          )}
          <div className="relative">
            <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} data-testid="login-email"
              placeholder="Email" required autoComplete="email"
              className="w-full pl-9 bg-white/5 border border-white/10 rounded-md px-3 py-2.5 outline-none focus:border-blue-400 text-sm" />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} data-testid="login-password"
              placeholder="Password (min 6 chars)" required minLength={6}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="w-full pl-9 bg-white/5 border border-white/10 rounded-md px-3 py-2.5 outline-none focus:border-blue-400 text-sm" />
          </div>

          {mode === "signup" && (
            <div>
              <label className="text-xs uppercase tracking-widest text-zinc-500">Choose your role</label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {ROLES.map((r) => (
                  <button type="button" key={r.id} data-testid={`role-${r.id}`}
                    onClick={() => setRole(r.id)}
                    className={`text-left rounded-md p-2.5 border transition-colors ${
                      role === r.id ? "border-blue-400 bg-blue-500/10" : "border-white/10 bg-white/5 hover:border-white/20"
                    }`}>
                    <div className="text-sm font-medium">{r.name}</div>
                    <div className="text-[10px] text-zinc-500">{r.tagline}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <button type="submit" disabled={busy} data-testid="login-submit"
            className="w-full inline-flex justify-center items-center gap-2 px-4 py-3 rounded-md bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium disabled:opacity-60">
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : (mode === "signup" ? "Create account" : "Sign in")}
            {!busy && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <div className="mt-4 text-[11px] text-zinc-500 text-center">
          Powered by Firebase Authentication · Your role is stored in Firestore.
        </div>
      </motion.div>
    </div>
  );
}
