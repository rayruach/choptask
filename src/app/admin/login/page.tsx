"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin }),
    });
    setBusy(false);
    if (!r.ok) { setErr("Wrong PIN."); return; }
    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="wrap page">
      <div className="card" style={{ maxWidth: 400, margin: "60px auto" }}>
        <h2 style={{ marginBottom: 8 }}>Admin</h2>
        <p className="sub" style={{ marginBottom: 0 }}>ChopTask internal panel</p>
        <form className="fc" onSubmit={submit} noValidate>
          <label htmlFor="pin">PIN</label>
          <input id="pin" type="password" autoComplete="off" autoFocus
            value={pin} onChange={(e) => setPin(e.target.value)} />
          <div className="err" role="alert">{err}</div>
          <button className="btn dark" type="submit" disabled={busy}>
            {busy ? "Checking…" : "Enter"}
          </button>
        </form>
      </div>
    </main>
  );
}
