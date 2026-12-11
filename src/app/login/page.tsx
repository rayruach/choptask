"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginPage() {
  return <Suspense><LoginInner /></Suspense>;
}

function LoginInner() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/dashboard";
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotId, setForgotId] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, password }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setErr(d.error || "Could not log you in."); return; }
    router.push(next);
    router.refresh();
  }

  async function sendReset(e: React.FormEvent) {
    e.preventDefault();
    setMsg(""); setErr("");
    const r = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: forgotId }),
    });
    const d = await r.json();
    if (d.message) setMsg(d.message);
    if (!r.ok) setErr(d.error || "Something went wrong.");
  }

  return (
    <main className="wrap page">
      <div className="card">
        <h2>Welcome back</h2>
        <p className="sub">Log in with your phone number or email.</p>
        <form className="fc" onSubmit={submit} noValidate>
          <label htmlFor="li">Phone number or email</label>
          <input id="li" type="tel" inputMode="tel" autoComplete="username" autoCapitalize="none"
            placeholder="0803 000 0000"
            value={id} onChange={(e) => setId(e.target.value)} />
          <label htmlFor="lp">Password</label>
          <div style={{ position: "relative" }}>
            <input
              id="lp"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{ paddingRight: 52 }}
            />
            <button type="button" onClick={() => setShowPw(!showPw)} style={{
              position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer",
              color: "var(--muted)", fontSize: ".85rem", fontWeight: 600, padding: 0,
            }}>
              {showPw ? "Hide" : "Show"}
            </button>
          </div>
          <div className="err" role="alert">{err}</div>
          <button className="btn dark" type="submit" disabled={busy}>
            {busy ? "Please wait..." : "Log in"}
          </button>
        </form>
        <p style={{ marginTop: 12, textAlign: "center" }}>
          <button className="lnk" onClick={() => setShowForgot(!showForgot)}>Forgot password?</button>
        </p>
        {showForgot && (
          <form className="fc" onSubmit={sendReset} noValidate style={{ marginTop: 12 }}>
            <label htmlFor="fi">Your phone number or email</label>
            <input id="fi" value={forgotId} onChange={(e) => setForgotId(e.target.value)} placeholder="0803 000 0000" />
            {msg && <p className="note">{msg}</p>}
            <button className="btn dark" type="submit">Send reset link</button>
          </form>
        )}
        <p className="sw">New here? <Link className="lnk" href={`/signup?next=${encodeURIComponent(next)}`}>Create an account</Link></p>
      </div>
    </main>
  );
}
