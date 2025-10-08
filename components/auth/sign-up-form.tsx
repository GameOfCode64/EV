"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SignUpForm() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  // --- SEND OTP ---
  async function sendOtp() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        setMessage("✅ OTP sent successfully! Check your Gmail inbox.");
      } else {
        setMessage(data.error || "❌ Failed to send OTP.");
      }
    } catch (err) {
      setMessage("⚠️ Something went wrong while sending OTP.");
    } finally {
      setLoading(false);
    }
  }

  // --- VERIFY OTP ---
  async function verifyOtp() {
    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (data.ok) {
        setVerified(true);
        setMessage("🎉 OTP verified successfully!");
      } else {
        setMessage(data.reason || "❌ Invalid OTP.");
      }
    } catch (err) {
      setMessage("⚠️ Verification failed.");
    } finally {
      setLoading(false);
    }
  }

  // --- COMPLETE SIGN UP ---
  async function handleSignUp() {
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-blue-100">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 space-y-6">
        <h2 className="text-3xl font-bold text-center text-gray-800">
          Create Your Account
        </h2>

        <div className="space-y-2">
          <Label>Email Address</Label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            disabled={otpSent}
          />
        </div>

        {!otpSent && (
          <Button
            onClick={sendOtp}
            disabled={loading || !email}
            className="w-full"
          >
            {loading ? "Sending OTP..." : "Send OTP"}
          </Button>
        )}

        {otpSent && !verified && (
          <>
            <div className="space-y-2">
              <Label>Enter OTP</Label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter the 6-digit OTP"
              />
            </div>
            <Button
              onClick={verifyOtp}
              disabled={loading || !code}
              className="w-full"
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </Button>
          </>
        )}

        {verified && (
          <Button
            onClick={handleSignUp}
            className="w-full bg-green-600 hover:bg-green-700"
          >
            Complete Sign Up
          </Button>
        )}

        {message && (
          <p className="text-center text-sm text-gray-600">{message}</p>
        )}

        {/* Bottom Links */}
        <div className="text-center text-sm text-gray-500 pt-4 border-t">
          <p>
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-blue-600 hover:underline font-medium"
            >
              Login here
            </Link>
          </p>
          <p className="mt-2">
            By signing up, you agree to our{" "}
            <Link href="/terms" className="text-blue-600 hover:underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-blue-600 hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
