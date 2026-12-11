"use client";
import { useState } from "react";
import Link from "next/link";

const phoneOk = (p: string) => /^\+?\d{10,14}$/.test(p);

export default function RestaurantApplyPage() {
  const [name, setName] = useState("");
  const [restPhone, setRestPhone] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [password, setPassword] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const op = ownerPhone.replace(/\s/g, "");
    if (!name || !phoneOk(op) || password.length < 6 || !city || !area || !address) {
      setErr("Fill every field, use a valid phone number and a password of 6 or more characters.");
      return;
    }
    setBusy(true);
    const r = await fetch("/api/restaurants/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name, restPhone, ownerPhone: op, password,
        city, area, address, hours,
        cuisine: "", meal: "", services: [],
      }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setErr(d.error || "Something went wrong. Try again."); return; }
    setDone(true);
  }

  if (done) {
    return (
      <main className="wrap page">
        <div className="card">
          <h2>Application received</h2>
          <p>Thanks, <b>{name}</b>. We will call {ownerPhone} to verify your restaurant before it goes live. Once approved you can log in and add your menu.</p>
          <Link className="btn dark" href="/eat" style={{ marginTop: 14 }}>View partner restaurants</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="wrap page" style={{ maxWidth: 560 }}>
      <Link className="back" href="/eat">Back</Link>
      <div className="card">
        <h2>List your restaurant</h2>
        <p className="sub">We verify every restaurant before it appears. Once approved, log in to add your menu and photos.</p>
        <form className="fc" onSubmit={submit} noValidate>
          <label htmlFor="rn">Restaurant name</label>
          <input id="rn" autoComplete="organization" value={name} onChange={(e) => setName(e.target.value)} />

          <label htmlFor="rtp">Restaurant phone number</label>
          <input id="rtp" type="tel" inputMode="tel" value={restPhone} onChange={(e) => setRestPhone(e.target.value)} />

          <label htmlFor="rc">City</label>
          <input id="rc" value={city} onChange={(e) => setCity(e.target.value)} />

          <label htmlFor="ra">Area</label>
          <input id="ra" placeholder="e.g. Yaba" value={area} onChange={(e) => setArea(e.target.value)} />

          <label htmlFor="rd">Street address</label>
          <input id="rd" value={address} onChange={(e) => setAddress(e.target.value)} />

          <label htmlFor="rh">Opening hours</label>
          <input id="rh" placeholder="e.g. 8am to 9pm" value={hours} onChange={(e) => setHours(e.target.value)} />

          <label htmlFor="rop">Your phone number (for your login)</label>
          <input id="rop" type="tel" inputMode="tel" autoComplete="tel" value={ownerPhone} onChange={(e) => setOwnerPhone(e.target.value)} />

          <label htmlFor="rw">Create a password</label>
          <input id="rw" type="password" placeholder="6 or more characters" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />

          <div className="err" role="alert">{err}</div>
          <button className="btn dark" type="submit" disabled={busy}>{busy ? "Sending..." : "Send application"}</button>
        </form>
      </div>
    </main>
  );
}
