
"use client";

import { useState } from "react";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase/client";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      window.location.href = "/admin/dashboard";
    } catch (signInError) {
      const code = typeof signInError === "object" && signInError !== null && "code" in signInError
        ? String(signInError.code)
        : "";
      const errors: Record<string, string> = {
        "auth/invalid-credential": "Firebase did not accept this email and password. Reset the account password in Firebase Authentication and try again.",
        "auth/wrong-password": "That password is incorrect. Reset the account password in Firebase Authentication and try again.",
        "auth/user-not-found": "This email is not registered in the Firebase project configured for this site.",
        "auth/operation-not-allowed": "Email/password sign-in is disabled. Enable it in Firebase Authentication → Sign-in method.",
        "auth/invalid-api-key": "The Firebase API key is invalid. Check the Firebase configuration in .env.local and Cloudflare build variables.",
        "auth/network-request-failed": "Firebase could not be reached. Check your internet connection and try again.",
        "auth/too-many-requests": "Too many failed attempts. Wait a little and try again or reset the password.",
      };
      setError(errors[code] ?? `Sign-in failed${code ? ` (${code})` : ""}. Check the Firebase account and configuration.`);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError("");
    setNotice("");
    if (!email.trim()) {
      setError("Enter your admin email above, then choose Forgot password.");
      return;
    }

    setResetting(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice("If that email is registered, Firebase has sent a password reset link. Check your inbox and spam folder.");
    } catch {
      setError("Could not send the reset email. Check the email address and Firebase Auth settings, then try again.");
    } finally {
      setResetting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#111111] px-5">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md rounded-2xl border border-white/10 bg-white p-8 shadow-2xl"
      >
        <p className="mb-2 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A16207]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#FACC15]" aria-hidden="true" />
          Content Management
        </p>
        <h1 className="mb-2 text-2xl font-semibold text-[#111111]">
          Studio Cave Admin
        </h1>

        <p className="mb-8 text-sm text-[#666660]">
          Sign in to manage your blog content.
        </p>

        <label className="mb-2 block text-xs font-semibold text-[#111111]">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-5 w-full rounded-lg border border-[#D4D4CC] bg-white p-3 text-sm text-[#111111] outline-none focus:border-[#111111]"
          placeholder="Admin email"
        />

        <label className="mb-2 block text-xs font-semibold text-[#111111]">Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-5 w-full rounded-lg border border-[#D4D4CC] bg-white p-3 text-sm text-[#111111] outline-none focus:border-[#111111]"
          placeholder="Password"
        />

        <button
          type="button"
          onClick={() => void handlePasswordReset()}
          disabled={resetting}
          className="-mt-2 mb-5 text-sm font-medium text-[#A16207] hover:underline disabled:opacity-60"
        >
          {resetting ? "Sending reset email…" : "Forgot password?"}
        </button>

        {error && (
          <p className="mb-4 rounded-lg bg-[#fbefed] p-3 text-sm text-[#99443d]">{error}</p>
        )}
        {notice && (
          <p role="status" className="mb-4 rounded-lg bg-[#FEF9C3] p-3 text-sm text-[#854D0E]">{notice}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-[#FACC15] p-3 font-semibold text-[#111111] transition hover:bg-[#FDE047] disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </main>
  );
}
