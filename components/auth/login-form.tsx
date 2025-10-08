"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL || "").replace(
  /\/$/,
  ""
);
const LOGIN_ENDPOINTS = ["/auth/login", "/auth/sign-in"]; // fallback order, adjust to your backend

export default function LoginForm() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [message, setMessage] = React.useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);
      let lastErr: any = null;

      for (const path of LOGIN_ENDPOINTS) {
        try {
          const res = await fetch(`${API_BASE}${path}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include", // include cookies for session auth
            body: JSON.stringify({ email, password }),
          });
          if (res.ok) {
            setMessage("Signed in successfully.");
            // Optionally redirect after a short delay if your backend sets a session cookie
            // setTimeout(() => window.location.assign("/"), 500)
            return;
          } else {
            const data = await safeJson(res);
            lastErr =
              data?.message || data?.error || `Sign in failed (${res.status}).`;
          }
        } catch (err) {
          lastErr = err;
        }
      }

      throw new Error(
        typeof lastErr === "string"
          ? lastErr
          : "Unable to sign in. Please try again."
      );
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function safeJson(res: Response) {
    return res
      .text()
      .then((t) => (t ? JSON.parse(t) : {}))
      .catch(() => ({}));
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-invalid={!!error && !email}
          aria-describedby="email-error"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!error && !password}
          aria-describedby="password-error"
        />
      </div>

      {error ? (
        <p id="email-error" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-sm text-muted-foreground">{message}</p>
      ) : null}

      <div className="flex items-center justify-between">
        <div className="text-sm">
          <Link
            href="/sign-up"
            className={cn(
              "underline underline-offset-4 text-muted-foreground hover:text-foreground"
            )}
          >
            Don&apos;t have an account?
          </Link>
        </div>
        <Link
          href="#"
          className="text-sm underline underline-offset-4 text-muted-foreground hover:text-foreground"
        >
          Forgot password
        </Link>
      </div>

      <Button
        type="submit"
        disabled={loading}
        className={cn(
          "w-full bg-primary text-primary-foreground hover:opacity-95"
        )}
        aria-busy={loading}
        aria-live="polite"
      >
        {loading ? "Signing in…" : "Sign in"}
      </Button>

      <div className="text-center text-sm">
        <Link
          href="/stations/register"
          className="underline underline-offset-4 text-muted-foreground hover:text-foreground"
        >
          Own a charger? Register your home station
        </Link>
      </div>
    </form>
  );
}
