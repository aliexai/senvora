"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ArrowUpRight, KeyRound, AlertCircle, CheckCircle2 } from "lucide-react";
import Logo from "@/components/logo";

export default function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const resetToken = search.get("reset") || "";

  const [mode, setMode] = useState<"login" | "forgot" | "reset">(resetToken ? "reset" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function post(url: string, body: unknown) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Request failed.");
    return json;
  }

  async function onLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const json = await post("/api/auth/login", { email, password });
      router.push(json.redirect || "/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed.");
      setLoading(false);
    }
  }

  async function onForgot(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const json = await post("/api/auth/forgot", { email });
      setInfo(json.message);
      setMode("login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  }

  async function onReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await post("/api/auth/reset", { token: resetToken, password: nextPassword });
      setInfo("Password updated — sign in with your new password.");
      setMode("login");
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-tint lg:grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-panel lg:block">
        <div className="tech-grid-dark absolute inset-0" aria-hidden />
        <div className="absolute -right-20 top-1/3 h-72 w-72 rounded-full bg-accent/20 blur-[110px]" aria-hidden />
        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo wordmarkColor="text-white" subColor="text-white/50" />
          <div>
            <p className="label text-accent">Admin console</p>
            <h1 className="mt-5 max-w-sm text-[2.1rem] leading-[1.12] font-semibold text-white">
              Manage projects, services and content — without touching code.
            </h1>
            <p className="mt-5 max-w-sm text-[0.9rem] leading-relaxed text-white/55">
              Session-protected control panel for SENVORA Technologies. All actions are logged against your admin
              account and require an authenticated session.
            </p>
          </div>
          <p className="label text-white/30">Secure. Build. Innovate.</p>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden">
            <Logo />
          </div>

          <p className="label mt-8 text-accent-deep lg:mt-0">
            {mode === "login" ? "Administrator sign in" : mode === "forgot" ? "Password recovery" : "Set new password"}
          </p>
          <h2 className="mt-4 text-[1.7rem] leading-tight font-semibold text-ink">
            {mode === "login" ? "Welcome back." : mode === "forgot" ? "Reset your access." : "Choose a new password."}
          </h2>

          {info && (
            <p className="mt-5 flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-[0.85rem] leading-relaxed text-emerald-800">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
              {info}
            </p>
          )}

          {error && (
            <p className="mt-5 flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-3 text-[0.85rem] text-red-700">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              {error}
            </p>
          )}

          {mode === "login" && (
            <form onSubmit={onLogin} className="mt-7 space-y-5">
              <div>
                <label className="field-label" htmlFor="a-email">
                  Email
                </label>
                <input
                  id="a-email"
                  type="email"
                  className="field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="a-password">
                  Password
                </label>
                <input
                  id="a-password"
                  type="password"
                  className="field"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : <ArrowUpRight size={16} />}
                Sign in
              </button>
              <div className="flex items-center justify-between text-[0.8rem]">
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setError("");
                    setInfo("");
                  }}
                  className="text-mute transition-colors hover:text-ink"
                >
                  Forgot password?
                </button>
                <a href="/" className="text-mute transition-colors hover:text-ink">
                  Back to website
                </a>
              </div>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={onForgot} className="mt-7 space-y-5">
              <div>
                <label className="field-label" htmlFor="f-email">
                  Admin email
                </label>
                <input
                  id="f-email"
                  type="email"
                  className="field"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <p className="text-[0.8rem] leading-relaxed text-mute">
                This server has no outbound mail configured, so the reset link is written to the server console log for
                the operator. It expires in 30 minutes.
              </p>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
                Generate reset link
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
                className="text-[0.8rem] text-mute transition-colors hover:text-ink"
              >
                ← Back to sign in
              </button>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={onReset} className="mt-7 space-y-5">
              <div>
                <label className="field-label" htmlFor="r-password">
                  New password (min 10 characters)
                </label>
                <input
                  id="r-password"
                  type="password"
                  className="field"
                  value={nextPassword}
                  onChange={(e) => setNextPassword(e.target.value)}
                  minLength={10}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
                Set password
              </button>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="text-[0.8rem] text-mute transition-colors hover:text-ink"
              >
                ← Back to sign in
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
