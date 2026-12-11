"use client";
import { useEffect, useState } from "react";

type Bank = { name: string; code: string };

export default function PaymentDetails() {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bankCode, setBankCode] = useState("");
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [current, setCurrent] = useState<{ bankName: string; bankAccountNumber: string; bankAccountName: string; hasBank: boolean } | null>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    // Load bank list
    fetch("/api/me/verify-bank").then((r) => r.json()).then((d) => {
      if (d.banks?.length) { setBanks(d.banks); setBankCode(d.banks[0].code); setBankName(d.banks[0].name); }
    }).catch(() => {});
    // Load current saved details
    fetch("/api/restaurant/bank").then((r) => r.json()).then((d) => {
      if (d.bankName) setCurrent(d);
    }).catch(() => {});
  }, []);

  async function verify() {
    if (accountNumber.length !== 10) { setErr("Enter a 10-digit account number."); return; }
    setErr(""); setVerifying(true);
    const r = await fetch("/api/me/verify-bank", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountNumber, bankCode }),
    });
    const d = await r.json();
    setVerifying(false);
    if (!r.ok) { setErr(d.error || "Could not verify account."); return; }
    setAccountName(d.accountName);
    setBankName(banks.find((b) => b.code === bankCode)?.name || bankCode);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!accountName) { setErr("Verify the account first."); return; }
    setErr(""); setMsg(""); setSaving(true);
    const r = await fetch("/api/restaurant/bank", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bankCode, bankName, accountNumber, accountName }),
    });
    const d = await r.json();
    setSaving(false);
    if (!r.ok) { setErr(d.error || "Could not save."); return; }
    setMsg(d.message);
    setCurrent({ bankName, bankAccountNumber: accountNumber, bankAccountName: accountName, hasBank: true });
    setAccountName(""); setAccountNumber("");
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ margin: 0 }}>Payment details</h3>
        {current?.hasBank && (
          <span style={{ background: "#BFE5CD", color: "#0A3B2C", borderRadius: 99, padding: "2px 10px", fontSize: ".82rem", fontWeight: 700 }}>
            Verified
          </span>
        )}
      </div>

      <p style={{ color: "var(--muted)", fontSize: ".9rem", marginBottom: 16, lineHeight: 1.5 }}>
        Add your restaurant bank account so ChopTask can send payments directly when customers use their meal rewards here.
        Your account is verified once by Paystack — payments arrive within minutes.
      </p>

      {/* Current saved details */}
      {current?.hasBank && (
        <div style={{ background: "var(--bg)", borderRadius: 12, padding: "12px 16px", marginBottom: 20 }}>
          <div style={{ fontSize: ".8rem", fontWeight: 700, color: "var(--muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: ".06em" }}>Current account</div>
          <div style={{ fontWeight: 700 }}>{current.bankAccountName}</div>
          <div style={{ color: "var(--muted)", fontSize: ".88rem" }}>{current.bankName} &middot; {current.bankAccountNumber?.slice(0, 3)}*****{current.bankAccountNumber?.slice(-2)}</div>
        </div>
      )}

      <form className="fc" onSubmit={save} noValidate>
        <label htmlFor="rbb">{current?.hasBank ? "Update bank" : "Bank"}</label>
        <select
          id="rbb"
          value={bankCode}
          onChange={(e) => {
            setBankCode(e.target.value);
            setBankName(banks.find((b) => b.code === e.target.value)?.name || "");
            setAccountName("");
          }}
        >
          {banks.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
        </select>

        <label htmlFor="rban">Account number</label>
        <input
          id="rban"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="10 digits"
          value={accountNumber}
          onChange={(e) => { setAccountNumber(e.target.value); setAccountName(""); setErr(""); }}
        />

        {accountNumber.length === 10 && !accountName && (
          <button
            type="button"
            className="btn sm out"
            onClick={verify}
            disabled={verifying}
            style={{ marginTop: 8 }}
          >
            {verifying ? "Verifying..." : "Verify account"}
          </button>
        )}

        {accountName && (
          <div style={{
            background: "#BFE5CD", borderRadius: 10, padding: "10px 14px",
            marginTop: 8, fontSize: ".9rem", fontWeight: 700, color: "#0A3B2C",
          }}>
            Account name: {accountName}
          </div>
        )}

        {err && <div className="err" role="alert" style={{ marginTop: 8 }}>{err}</div>}
        {msg && <p className="note" style={{ color: "var(--forest)", marginTop: 8 }}>{msg}</p>}

        <button
          className="btn dark"
          type="submit"
          disabled={saving || !accountName}
          style={{ marginTop: 16 }}
        >
          {saving ? "Saving..." : current?.hasBank ? "Update bank details" : "Save bank details"}
        </button>
      </form>
    </div>
  );
}
