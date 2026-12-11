"use client";
import { useState } from "react";

export default function VerifyPage() {
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState("");
  const [detail, setDetail] = useState("");
  const [ok, setOk] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(""); setDetail(""); setOk(null);
    const clean = code.trim().toUpperCase();
    const isGift = clean.startsWith("GIFT-");
    const endpoint = isGift ? "/api/gift/redeem" : "/api/verify";
    const r = await fetch(endpoint, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: clean }),
    });
    const d = await r.json();
    setBusy(false);
    setOk(!!d.valid);
    setMsg(d.valid ? d.message : d.error || d.message);
    if (d.valid && isGift) {
      setDetail(`Meal: ${d.meal} | From: ${d.from} | For: ${d.for}`);
    } else if (d.valid && d.meal) {
      setDetail(`Meal: ${d.meal}`);
    }
  }

  return (
    <main className="wrap page">
      <div className="card">
        <h2>Verify a code</h2>
        <p className="sub">For partner restaurants. Enter a CHOP code (task reward) or GIFT code (gift meal) that a customer shows you.</p>
        <form className="fc" onSubmit={check} noValidate>
          <label htmlFor="vc">Meal code</label>
          <input
            id="vc"
            placeholder="CHOP-7K2Q or GIFT-ABC123"
            autoCapitalize="characters"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <div
            role="alert"
            style={{
              color: ok === true ? "#0A3B2C" : ok === false ? "#B3261E" : "transparent",
              fontWeight: 700, minHeight: "1.4em", marginTop: 8,
            }}
          >
            {msg}
          </div>
          {detail && (
            <div style={{ background: "var(--bg)", borderRadius: 10, padding: "10px 14px", fontSize: ".9rem", marginBottom: 8 }}>
              {detail}
            </div>
          )}
          <button className="btn dark" type="submit" disabled={busy}>
            {busy ? "Checking..." : "Check code"}
          </button>
        </form>
      </div>
    </main>
  );
}
