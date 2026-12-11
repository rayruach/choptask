"use client";
import { useState } from "react";

export type RestaurantOption = {
  name: string;
  slug?: string | null;
  bankAccountName: string | null;
  bankAccountNumber: string | null;
  bankCode: string | null;
  bankName: string | null;
  paystackRecipientCode: string | null;
};

type Bank = { name: string; code: string };

type Reward = {
  id: number; title: string; sponsor: string;
  rewardValue: number; cashAmount: number;
};

type SearchResult = {
  name: string; area: string; city: string; hasBank: boolean;
  bankAccountName: string | null; bankAccountNumber: string | null;
  bankCode: string | null; bankName: string | null;
};

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

export default function RewardClaimCard({
  reward, partnerRestaurants, restaurantOptions, onDone,
}: {
  reward: Reward;
  partnerRestaurants: string[];
  restaurantOptions: RestaurantOption[];
  onDone: () => void;
}) {
  type Step = "choose" | "partner" | "anyRest" | "anyRestManual" | "done";

  const [step, setStep] = useState<Step>("choose");
  const [result, setResult] = useState<{ type: string; message: string; code?: string } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  // Partner restaurant
  const [partnerChoice, setPartnerChoice] = useState(partnerRestaurants[0] || "");

  // Any restaurant search
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selected, setSelected] = useState<SearchResult | null>(null);

  // Manual bank entry (fallback)
  const [manualName, setManualName] = useState("");
  const [manualBank, setManualBank] = useState("");
  const [manualBankCode, setManualBankCode] = useState("");
  const [manualAccNum, setManualAccNum] = useState("");
  const [manualAccName, setManualAccName] = useState("");
  const [banks, setBanks] = useState<Bank[]>([]);
  const [banksLoaded, setBanksLoaded] = useState(false);
  const [verifying, setVerifying] = useState(false);

  async function searchRestaurants(q: string) {
    setQuery(q);
    if (q.length < 2) { setSearchResults([]); return; }
    setSearching(true);
    const r = await fetch(`/api/restaurants/search?q=${encodeURIComponent(q)}`);
    const d = await r.json();
    setSearching(false);
    setSearchResults(d.results || []);
  }

  async function loadBanks() {
    if (banksLoaded) return;
    const r = await fetch("/api/me/verify-bank");
    const d = await r.json();
    if (d.banks?.length) { setBanks(d.banks); setManualBankCode(d.banks[0].code); setManualBank(d.banks[0].name); }
    setBanksLoaded(true);
  }

  async function verifyManual() {
    setErr(""); setVerifying(true);
    const r = await fetch("/api/me/verify-bank", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ accountNumber: manualAccNum, bankCode: manualBankCode }),
    });
    const d = await r.json();
    setVerifying(false);
    if (!r.ok) { setErr(d.error || "Could not verify account."); return; }
    setManualAccName(d.accountName);
    setManualBank(banks.find((b) => b.code === manualBankCode)?.name || manualBankCode);
  }

  async function claimPartner() {
    setBusy(true); setErr("");
    const r = await fetch(`/api/rewards/${reward.id}/claim`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choice: "meal", restaurant: partnerChoice }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setErr(d.error || "Something went wrong."); return; }
    setResult({ type: "code", message: `Show this code at ${partnerChoice}. Valid for 7 days.`, code: d.code });
    setStep("done");
  }

  async function claimAnyRestaurant(restData: {
    name: string; bankCode?: string | null; bankName?: string | null;
    accountNumber: string; accountName: string;
  }) {
    setBusy(true); setErr("");
    const r = await fetch(`/api/rewards/${reward.id}/claim`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        choice: "anyRestaurant",
        anyRestaurant: {
          name: restData.name,
          bankCode: restData.bankCode,
          bankName: restData.bankName,
          accountNumber: restData.accountNumber,
          accountName: restData.accountName,
        },
      }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setErr(d.error || "Something went wrong."); return; }
    setResult({ type: "transfer", message: d.message });
    setStep("done");
  }

  async function claimCash() {
    setBusy(true); setErr("");
    const r = await fetch(`/api/rewards/${reward.id}/claim`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ choice: "cash" }),
    });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) { setErr(d.error === "no_bank" ? "Add your bank account in Settings first." : d.error || "Something went wrong."); return; }
    setResult({ type: "cash", message: `${naira(d.cashAmount)} sent to ${d.to}. Arrives within minutes.` });
    setStep("done");
  }

  const cardStyle = {
    background: "var(--surface)", borderRadius: 18, padding: "18px 16px",
    boxShadow: "0 2px 0 var(--line)", marginBottom: 16,
  };

  // ── DONE ──
  if (step === "done" && result) {
    return (
      <div style={{ ...cardStyle, background: "#BFE5CD" }}>
        <p style={{ fontWeight: 700, margin: "0 0 6px", color: "#0A3B2C" }}>
          {result.type === "code" ? "Meal ticket ready" : result.type === "transfer" ? "Payment sent to restaurant" : "Cash sent"}
        </p>
        {result.code && (
          <div style={{ font: "800 1.8rem var(--display)", letterSpacing: ".08em", color: "#0A3B2C", margin: "10px 0" }}>
            {result.code}
          </div>
        )}
        <p style={{ margin: 0, fontSize: ".9rem", color: "#0A3B2C" }}>{result.message}</p>
        <button className="btn sm dark" style={{ marginTop: 12 }} onClick={onDone}>Done</button>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      <div style={{ marginBottom: 14 }}>
        <strong style={{ display: "block" }}>{reward.title}</strong>
        <span style={{ fontSize: ".88rem", color: "var(--muted)" }}>
          By {reward.sponsor} &middot; {naira(reward.rewardValue)} reward
        </span>
      </div>

      {/* ── CHOOSE ── */}
      {step === "choose" && (
        <>
          <p style={{ fontSize: ".9rem", color: "var(--muted)", marginBottom: 14 }}>How would you like to use this reward?</p>
          <div style={{ display: "grid", gap: 10 }}>
            {partnerRestaurants.length > 0 && (
              <button className="btn dark" style={{ width: "100%", textAlign: "left", justifyContent: "flex-start" }}
                onClick={() => setStep("partner")}>
                Eat at a partner restaurant
              </button>
            )}
            <button className="btn out" style={{ width: "100%", textAlign: "left", justifyContent: "flex-start" }}
              onClick={() => setStep("anyRest")}>
              Eat anywhere near me
            </button>
            <button className="btn out" style={{ width: "100%", textAlign: "left" }}
              onClick={claimCash} disabled={busy}>
              Cash out {naira(reward.cashAmount)} to my bank
            </button>
          </div>
          {err && <p className="err" style={{ marginTop: 8 }}>{err}</p>}
        </>
      )}

      {/* ── PARTNER RESTAURANT ── */}
      {step === "partner" && (
        <>
          <label htmlFor="prest" style={{ display: "block", fontWeight: 700, fontSize: ".9rem", marginBottom: 6 }}>Pick a restaurant</label>
          <select id="prest" value={partnerChoice} onChange={(e) => setPartnerChoice(e.target.value)}>
            {partnerRestaurants.map((r) => <option key={r}>{r}</option>)}
          </select>
          <p style={{ fontSize: ".85rem", color: "var(--muted)", margin: "8px 0 14px" }}>Your CHOP code is valid for 7 days.</p>
          {err && <p className="err">{err}</p>}
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn dark" disabled={busy} onClick={claimPartner} style={{ flex: 1 }}>
              {busy ? "Please wait..." : "Get meal code"}
            </button>
            <button className="btn out" onClick={() => setStep("choose")} style={{ flex: 1 }}>Back</button>
          </div>
        </>
      )}

      {/* ── ANY RESTAURANT — search ── */}
      {step === "anyRest" && (
        <>
          <p style={{ fontSize: ".88rem", color: "var(--muted)", marginBottom: 14 }}>
            Tell us the restaurant. We will find them, send the payment, and notify you — no photo needed.
          </p>
          <label style={{ display: "block", fontWeight: 700, fontSize: ".9rem", marginBottom: 6 }}>Search for a restaurant</label>
          <input
            type="search"
            placeholder="Type restaurant name..."
            value={query}
            onChange={(e) => searchRestaurants(e.target.value)}
            autoFocus
          />
          {searching && <p style={{ fontSize: ".85rem", color: "var(--muted)", marginTop: 6 }}>Searching...</p>}
          {searchResults.length > 0 && (
            <div style={{ marginTop: 10, display: "grid", gap: 8 }}>
              {searchResults.map((r) => (
                <button
                  key={r.name}
                  onClick={() => {
                    if (r.hasBank && r.bankAccountNumber && r.bankAccountName) {
                      setSelected(r);
                    } else {
                      // No bank on file — go to manual entry
                      setManualName(r.name);
                      setStep("anyRestManual");
                      loadBanks();
                    }
                  }}
                  style={{
                    background: "var(--bg)", border: "2px solid var(--line)", borderRadius: 12,
                    padding: "12px 14px", textAlign: "left", cursor: "pointer",
                    display: "flex", justifyContent: "space-between", alignItems: "center",
                    font: "inherit", touchAction: "manipulation",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{r.name}</div>
                    <div style={{ fontSize: ".82rem", color: "var(--muted)" }}>{r.area}, {r.city}</div>
                  </div>
                  {r.hasBank ? (
                    <span style={{ background: "#BFE5CD", color: "#0A3B2C", borderRadius: 99, padding: "2px 10px", fontSize: ".78rem", fontWeight: 700 }}>
                      Ready
                    </span>
                  ) : (
                    <span style={{ background: "var(--line)", color: "var(--muted)", borderRadius: 99, padding: "2px 10px", fontSize: ".78rem", fontWeight: 700 }}>
                      Add bank
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
          {query.length >= 2 && !searching && searchResults.length === 0 && (
            <div style={{ marginTop: 10 }}>
              <p style={{ fontSize: ".88rem", color: "var(--muted)", margin: "0 0 10px" }}>
                Restaurant not on ChopTask yet.
              </p>
              <button className="btn sm out" onClick={() => { setManualName(query); setStep("anyRestManual"); loadBanks(); }}>
                Enter their bank details manually
              </button>
            </div>
          )}

          {/* Confirm selected restaurant */}
          {selected && (
            <div style={{ marginTop: 14, background: "#BFE5CD", borderRadius: 12, padding: "12px 14px" }}>
              <p style={{ fontWeight: 700, margin: "0 0 4px", color: "#0A3B2C" }}>Send {naira(reward.rewardValue)} to {selected.name}?</p>
              <p style={{ margin: "0 0 12px", fontSize: ".85rem", color: "#0A3B2C" }}>
                Account: {selected.bankAccountName} &middot; {selected.bankName}
              </p>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn sm dark" disabled={busy}
                  onClick={() => claimAnyRestaurant({
                    name: selected.name,
                    bankCode: selected.bankCode,
                    bankName: selected.bankName,
                    accountNumber: selected.bankAccountNumber!,
                    accountName: selected.bankAccountName!,
                  })}
                  style={{ flex: 1 }}
                >
                  {busy ? "Sending..." : "Yes, send payment"}
                </button>
                <button className="btn sm out" onClick={() => setSelected(null)} style={{ flex: 1 }}>Cancel</button>
              </div>
            </div>
          )}

          {err && <p className="err" style={{ marginTop: 8 }}>{err}</p>}
          <button className="btn out" onClick={() => setStep("choose")} style={{ marginTop: 14, width: "100%" }}>Back</button>
        </>
      )}

      {/* ── ANY RESTAURANT — manual bank entry ── */}
      {step === "anyRestManual" && (
        <>
          <p style={{ fontSize: ".88rem", color: "var(--muted)", marginBottom: 14 }}>
            Enter {manualName || "the restaurant"}&apos;s bank account details. We verify and send payment immediately.
          </p>
          <label style={{ display: "block", fontWeight: 700, fontSize: ".9rem", marginBottom: 6 }}>Restaurant name</label>
          <input value={manualName} onChange={(e) => setManualName(e.target.value)} style={{ marginBottom: 12 }} />
          <label style={{ display: "block", fontWeight: 700, fontSize: ".9rem", marginBottom: 6 }}>Their bank</label>
          <select value={manualBankCode}
            onChange={(e) => { setManualBankCode(e.target.value); setManualAccName(""); setManualBank(banks.find((b) => b.code === e.target.value)?.name || ""); }}
            style={{ marginBottom: 12 }}>
            {banks.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
          </select>
          <label style={{ display: "block", fontWeight: 700, fontSize: ".9rem", marginBottom: 6 }}>Their account number</label>
          <input type="tel" inputMode="numeric" maxLength={10} placeholder="10 digits"
            value={manualAccNum} onChange={(e) => { setManualAccNum(e.target.value); setManualAccName(""); setErr(""); }}
            style={{ marginBottom: 8 }} />
          {manualAccNum.length === 10 && !manualAccName && (
            <button className="btn sm out" onClick={verifyManual} disabled={verifying} style={{ marginBottom: 12 }}>
              {verifying ? "Verifying..." : "Verify account"}
            </button>
          )}
          {manualAccName && (
            <div style={{ background: "#BFE5CD", borderRadius: 10, padding: "10px 14px", marginBottom: 14, fontSize: ".9rem", fontWeight: 700, color: "#0A3B2C" }}>
              Account name: {manualAccName}
            </div>
          )}
          {err && <p className="err" style={{ marginBottom: 8 }}>{err}</p>}
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn dark" disabled={!manualAccName || !manualName || busy}
              onClick={() => claimAnyRestaurant({ name: manualName, bankCode: manualBankCode, bankName: manualBank, accountNumber: manualAccNum, accountName: manualAccName })}
              style={{ flex: 1 }}>
              {busy ? "Sending..." : `Send ${naira(reward.rewardValue)} to restaurant`}
            </button>
            <button className="btn out" onClick={() => setStep("anyRest")} style={{ flex: 1 }}>Back</button>
          </div>
        </>
      )}
    </div>
  );
}
