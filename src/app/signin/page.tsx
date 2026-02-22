"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
  }
}

export default function SignInPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmation, setConfirmation] =
    useState<ConfirmationResult | null>(null);
  const [loading, setLoading] = useState(false);

  // 🔹 Create user document if not exists
  const handleUserDoc = async (user: any) => {
    const userRef = doc(db, "users", user.uid);
    const snap = await getDoc(userRef);

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email || null,
        phone: user.phoneNumber || null,
        createdAt: serverTimestamp(),
      });
    }
  };

  // 🔹 Google Login
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      await handleUserDoc(result.user);
      router.push("/dashboard");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Email Login
  const handleEmailLogin = async () => {
    try {
      setLoading(true);
      const result = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      await handleUserDoc(result.user);
      router.push("/dashboard");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Email Signup
  const handleEmailSignup = async () => {
    try {
      setLoading(true);
      const result = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await handleUserDoc(result.user);
      router.push("/dashboard");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Setup reCAPTCHA safely
  const setupRecaptcha = async () => {
    if (typeof window === "undefined") return;

    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(
        auth,
        "recaptcha-container",
        {
          size: "normal",
        }
      );

      await window.recaptchaVerifier.render();
    }
  };

  // 🔹 Send OTP
  const sendOTP = async () => {
    if (!phone) return alert("Enter phone number with country code");

    try {
      setLoading(true);
      await setupRecaptcha();

      const result = await signInWithPhoneNumber(
        auth,
        phone,
        window.recaptchaVerifier!
      );

      setConfirmation(result);
      alert("OTP sent successfully!");
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Verify OTP
  const verifyOTP = async () => {
    if (!confirmation) return;

    try {
      setLoading(true);
      const result = await confirmation.confirm(otp);
      await handleUserDoc(result.user);
      router.push("/dashboard");
    } catch (error: any) {
      alert("Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-y-auto">
      <div className="max-w-md mx-auto px-6 py-20">
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 space-y-6 shadow-xl">

          <div className="text-center space-y-2">
            <h1 className="text-3xl font-semibold">Welcome Back</h1>
            <p className="text-gray-400 text-sm">
              Sign in to continue to StudyWise
            </p>
          </div>

          {/* Google */}
          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white text-black font-medium p-3 rounded-lg hover:opacity-90 transition disabled:opacity-50"
          >
            Continue with Google
          </button>

          <div className="text-center text-gray-500 text-sm">— OR —</div>

          {/* Email */}
          <div className="space-y-3">
            <input
              type="email"
              placeholder="Email"
              className="w-full p-3 rounded-lg bg-white/10 border border-white/10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full p-3 rounded-lg bg-white/10 border border-white/10"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <div className="flex gap-3">
              <button
                onClick={handleEmailLogin}
                disabled={loading}
                className="w-full bg-blue-600 p-3 rounded-lg disabled:opacity-50"
              >
                Login
              </button>
              <button
                onClick={handleEmailSignup}
                disabled={loading}
                className="w-full bg-green-600 p-3 rounded-lg disabled:opacity-50"
              >
                Signup
              </button>
            </div>
          </div>

          <div className="text-center text-gray-500 text-sm">— OR —</div>

          {/* Phone */}
          {!confirmation ? (
            <>
              <input
                type="text"
                placeholder="+91XXXXXXXXXX"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/10"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <button
                onClick={sendOTP}
                disabled={loading}
                className="w-full bg-purple-600 p-3 rounded-lg disabled:opacity-50"
              >
                Send OTP
              </button>
            </>
          ) : (
            <>
              <input
                type="text"
                placeholder="Enter OTP"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/10"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
              <button
                onClick={verifyOTP}
                disabled={loading}
                className="w-full bg-yellow-500 text-black p-3 rounded-lg disabled:opacity-50"
              >
                Verify OTP
              </button>
            </>
          )}

          {loading && (
            <p className="text-center text-gray-400 text-sm">
              Processing...
            </p>
          )}

          <div id="recaptcha-container"></div>
        </div>
      </div>
    </div>
  );
}