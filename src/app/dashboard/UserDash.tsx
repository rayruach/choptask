"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import RewardClaimCard, { RestaurantOption } from "./RewardClaimCard";

type Reward = {
  id: number; title: string; sponsor: string; status: string;
  code: string | null; restaurant: string | null; cashTo: string | null;
  rewardValue: number; cashAmount: number;
};

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

type Bank = { name: string; code: string };

export default function UserDash({
  name, phone, bank, restaurants, restaurantOptions, pending, rejected, rewards,
}: {
  name: string; phone: string;
  bank: { bank: string; number: string; name: string } | null;
  restaurants: string[];
  restaurantOptions: RestaurantOption[];
  pending: string[];
  rejected: { subId: number; title: string; disputed: string }[];
  rewards: Reward[];
}) {
  const router = useRouter();
  const [showBank, setShowBank] = useState(false);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [bnk, setBnk] = useState("");
  const [bnum, setBnum] = useState("");
  const [bname, setBname] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch("/api/me/bank").then((r) => r.json()).then((d) => {
      if (d.banks?.length) { setBanks(d.banks); setBnk(d.banks[0].code); }
    }).catch(() => {});
  }, []);

  async function saveBank(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    const bank = banks.find((b) => b.code === bnk);
    const r = await fetch("/api/me/bank", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bank: bank?.name || bnk, number: bnum, name: bname, bankCode: bnk }),
    });
    const d = await r.json();
    if (!r.ok) { setErr(d.error || "Could not save your account."); return; }
    router.refresh();
  }

  async function dispute(subId: number) {
    setErr("");
    const r = await fetch(`/api/submissions/${subId}/dispute`, { method: "POST" });
    const d = await r.json();
    if (!r.ok) { setErr(d.error || "Could not open the dispute."); return; }
    router.refresh();
  }

  const ready = rewards.filter((r) => r.status === "ready");
  const used = rewards.filter((r) => r.status !== "ready");

  return (
    <main className="wrap dash">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 8 }}>
        <div>
          <h2 style={{ margin: 0 }}>Hi, {name}</h2>
          <p className="sub" style={{ margin: 0 }}>{phone}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <a className="btn sm out" href="/account/settings">Settings</a>
          <button
            className="btn sm out"
            onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/"; }}
          >
            Log out
          </button>
        </div>
      </div>
      <div className="dg">
        <div className="dc wide" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>Do good, get fed</h3>
            <p className="empty" style={{ margin: 0 }}>Anyone can fund meals - post a task or free meal gift.</p>
          </div>
          <a className="btn dark sm" href="/post">Post a task or giveaway</a>
        </div>

        <div className="dc">
          <h3>Rewards waiting</h3>
          {pending.length > 0 && (
            <p className="note" style={{ background: "var(--bg)", borderRadius: 14, padding: 12, marginBottom: 12 }}>
              Being checked: {pending.join(", ")}
            </p>
          )}
          {rejected.length > 0 && (
            <div style={{ marginBottom: 14 }}>
              <p className="note" style={{ background: "#FFC2BC", borderRadius: 14, padding: 12, fontWeight: 700 }}>
                Not accepted ({rejected.length}). If you did the task honestly, dispute it and ChopTask will review.
              </p>
              {rejected.map((rj) => (
                <div className="rw" key={rj.subId}>
                  <div>
                    <b>{rj.title}</b>
                    <span>
                      {rj.disputed === "yes"
                        ? "Dispute open - ChopTask is reviewing it."
                        : rj.disputed === "resolved"
                        ? "Dispute reviewed and closed."
                        : "The poster did not accept your proof."}
                    </span>
                  </div>
                  <div className="rb">
                    {rj.disputed === "no" && (
                      <button className="btn sm out" onClick={() => dispute(rj.subId)}>Dispute this</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {ready.length ? ready.map((r) => (
            <RewardClaimCard
              key={r.id}
              reward={r}
              partnerRestaurants={restaurants}
              restaurantOptions={restaurantOptions}
              onDone={() => router.refresh()}
            />
          )) : (
            <p className="empty">Nothing waiting. <Link className="lnk" href="/#tasks">Find a task</Link> to earn your next reward.</p>
          )}
          <div className="err" role="alert">{err}</div>
        </div>

        <div className="dc">
          <h3>Payout account</h3>
          {bank && !showBank ? (
            <div>
              <p><b>{bank.bank}</b> ending {bank.number.slice(-4)}<br /><span className="by">{bank.name}</span></p>
              <button className="btn sm out" onClick={() => setShowBank(true)}>Change account</button>
            </div>
          ) : (
            <form className="fc" onSubmit={saveBank} noValidate>
              <label htmlFor="bb">Bank</label>
              <select id="bb" value={bnk} onChange={(e) => setBnk(e.target.value)}>
                {banks.map((b) => <option key={b.code} value={b.code}>{b.name}</option>)}
              </select>
              <label htmlFor="bn2">Account number</label>
              <input id="bn2" inputMode="numeric" maxLength={10} placeholder="10 digits" value={bnum} onChange={(e) => setBnum(e.target.value)} />
              <label htmlFor="bna">Account name</label>
              <input id="bna" autoComplete="name" value={bname} onChange={(e) => setBname(e.target.value)} />
              <div className="err" role="alert">{err}</div>
              <button className="btn dark" type="submit">Save account</button>
            </form>
          )}
        </div>

        <div className="dc wide">
          <h3>My tickets and payouts</h3>
          {used.length ? used.map((r) =>
            r.status === "ticket" || r.status === "redeemed" ? (
              <div className="tkt" key={r.id}>
                <div>
                  <b>{r.restaurant}</b>
                  <span>{r.title}</span>
                  <span>{r.status === "redeemed" ? "Used. Enjoyed." : "Show this code. Valid for 7 days."}</span>
                </div>
                <div className="cd">{r.code}</div>
              </div>
            ) : r.status === "anyRestaurant" ? (
              <div className="tkt" key={r.id}>
                <div>
                  <b>{r.title}</b>
                  <span>Upload your meal photo to trigger the restaurant transfer.</span>
                </div>
                <div className="cd" style={{ background: "#FFE08A", color: "#14231C" }}>Awaiting photo</div>
              </div>
            ) : r.status === "expired" ? (
              <div className="tkt" key={r.id} style={{ opacity: 0.5 }}>
                <div>
                  <b>{r.title}</b>
                  <span>24-hour window passed without a meal photo.</span>
                </div>
                <div className="cd">Expired</div>
              </div>
            ) : (
              <div className="tkt" key={r.id}>
                <div>
                  <b>{naira(r.cashAmount)} cash payout</b>
                  <span>{r.title}</span>
                  <span>To {r.cashTo}</span>
                </div>
                <div className="cd">Processing</div>
              </div>
            )
          ) : <p className="empty">Your meal tickets and payouts will show here.</p>}
        </div>
      </div>
    </main>
  );
}
