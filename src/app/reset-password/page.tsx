"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  return <Suspense><ResetInner /></Suspense>;
}

function ResetInner() {
  const token = useSearchParams().get("token") || "";
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (password !== confirm) { setErr("Passwords do not match."); return; }
    if (password.length < 6) { setErr("Password must be 6 or more characters."); return; }
    setBusy(true);
    const r = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setErr(d.error || "Something went wrong."); return; }
    setDone(true);
    setTimeout(() => router.push("/login"), 2500);
  }

  if (done) {
    return (
      <main className="wrap page">
        <div className="card">
          <h2>Password reset ✅</h2>
          <p className="sub">Your password has been changed. Taking you to login…</p>
        </div>
      </main>
    );
  }

  if (!token) {
    return (
      <main className="wrap page">
        <div className="card">
          <h2>Invalid link</h2>
          <p className="sub">This reset link is missing or broken. Request a new one.</p>
          <Link className="lnk" href="/login">Back to login</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap page">
      <div className="card">
        <h2>Set a new password</h2>
        <p className="sub">Pick something you have not used before.</p>
        <form className="fc" onSubmit={submit} noValidate>
          <label htmlFor="np">New password</label>
          <input id="np" type="password" autoComplete="new-password" placeholder="6 or more characters"
            value={password} onChange={(e) => setPassword(e.target.value)} />
          <label htmlFor="nc">Confirm new password</label>
          <input id="nc" type="password" autoComplete="new-password" placeholder="Same password again"
            value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <div className="err" role="alert">{err}</div>
          <button className="btn dark" type="submit" disabled={busy}>{busy ? "Saving…" : "Save new password"}</button>
        </form>
      </div>
    </main>
  );
}
