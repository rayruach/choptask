"use client";
import { useState } from "react";

export default function SettingsForm({
  currentEmail, phone, name,
}: {
  currentEmail: string; phone: string; name: string;
}) {
  const [email, setEmail] = useState(currentEmail);
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [emailMsg, setEmailMsg] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);
  const [pwBusy, setPwBusy] = useState(false);

  async function saveEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailErr(""); setEmailMsg("");
    setEmailBusy(true);
    const r = await fetch("/api/me/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "email", email }),
    });
    const d = await r.json();
    setEmailBusy(false);
    if (!r.ok) { setEmailErr(d.error || "Could not save."); return; }
    setEmailMsg(d.message);
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwErr(""); setPwMsg("");
    setPwBusy(true);
    const r = await fetch("/api/me/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "password", currentPassword: currentPw, newPassword: newPw }),
    });
    const d = await r.json();
    setPwBusy(false);
    if (!r.ok) { setPwErr(d.error || "Could not change password."); return; }
    setPwMsg(d.message);
    setCurrentPw(""); setNewPw("");
  }

  return (
    <div style={{ display: "grid", gap: 24 }}>

      {/* Account info */}
      <div className="card">
        <h3 style={{ fontSize: "1.1rem", marginBottom: 12 }}>Your details</h3>
        <div style={{ background: "var(--bg)", borderRadius: 12, padding: "12px 16px", marginBottom: 8 }}>
          <div style={{ fontSize: ".8rem", fontWeight: 700, color: "var(--muted)", marginBottom: 2 }}>NAME</div>
          <div style={{ fontWeight: 600 }}>{name}</div>
        </div>
        <div style={{ background: "var(--bg)", borderRadius: 12, padding: "12px 16px" }}>
          <div style={{ fontSize: ".8rem", fontWeight: 700, color: "var(--muted)", marginBottom: 2 }}>PHONE</div>
          <div style={{ fontWeight: 600 }}>{phone}</div>
        </div>
      </div>

      {/* Add / update email */}
      <div className="card">
        <h3 style={{ fontSize: "1.1rem", marginBottom: 4 }}>
          {currentEmail ? "Update email" : "Add email address"}
        </h3>
        <p className="sub" style={{ marginBottom: 16 }}>
          {currentEmail
            ? "Your current email is used for login and notifications."
            : "Add an email so you can log in with it and receive notifications."}
        </p>
        <form className="fc" onSubmit={saveEmail} noValidate>
          <label htmlFor="em">Email address</label>
          <input
            id="em"
            type="email"
            inputMode="email"
            autoCapitalize="none"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {emailMsg && <p className="note" style={{ color: "var(--forest)" }}>{emailMsg}</p>}
          <div className="err" role="alert">{emailErr}</div>
          <button className="btn dark" type="submit" disabled={emailBusy}>
            {emailBusy ? "Saving..." : "Save email"}
          </button>
        </form>
      </div>

      {/* Change password */}
      <div className="card">
        <h3 style={{ fontSize: "1.1rem", marginBottom: 4 }}>Change password</h3>
        <p className="sub" style={{ marginBottom: 16 }}>Enter your current password first to confirm it is you.</p>
        <form className="fc" onSubmit={savePassword} noValidate>
          <label htmlFor="cp">Current password</label>
          <div style={{ position: "relative" }}>
            <input
              id="cp"
              type={showPw ? "text" : "password"}
              autoComplete="current-password"
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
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
          <label htmlFor="np">New password</label>
          <input
            id="np"
            type={showPw ? "text" : "password"}
            autoComplete="new-password"
            placeholder="6 or more characters"
            value={newPw}
            onChange={(e) => setNewPw(e.target.value)}
          />
          {pwMsg && <p className="note" style={{ color: "var(--forest)" }}>{pwMsg}</p>}
          <div className="err" role="alert">{pwErr}</div>
          <button className="btn dark" type="submit" disabled={pwBusy}>
            {pwBusy ? "Saving..." : "Change password"}
          </button>
        </form>
      </div>
    </div>
  );
}
