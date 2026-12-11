"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export default function SignupPage() {
  return <Suspense><SignupInner /></Suspense>;
}

function SignupInner() {
  const router = useRouter();
  const next = useSearchParams().get("next") || "/dashboard";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone, password }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setErr(d.error || "Could not create your account."); return; }
    router.push(next);
    router.refresh();
  }

  return (
    <main className="wrap page">
      <div className="card">
        <h2>Create your account</h2>
        <p className="sub">Sign up with your phone number. You can add email later in settings.</p>
        <form className="fc" onSubmit={submit} noValidate>
          <label htmlFor="sn">Your name</label>
          <input id="sn" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          <label htmlFor="sp">Phone number</label>
          <input id="sp" type="tel" inputMode="tel" autoComplete="tel" placeholder="0803 000 0000" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <label htmlFor="sw">Password</label>
          <div style={{ position: "relative" }}>
            <input
              id="sw"
              type={showPw ? "text" : "password"}
              autoComplete="new-password"
              placeholder="6 or more characters"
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
            {busy ? "Please wait..." : "Create account"}
          </button>
        </form>
        <p className="sw">Already have an account? <Link className="lnk" href={`/login?next=${encodeURIComponent(next)}`}>Log in</Link></p>
      </div>
    </main>
  );
}
