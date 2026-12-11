"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MEAL_PRICE_MIN, platformFee, cashPayout } from "@/lib/constants";

type Step = "phone" | "login" | "new" | "ready";
type Mode = "task" | "freemeal";

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");
const REWARD_OPTIONS = [500, 1000, 1500, 2000, 3000, 5000];
const phoneOk = (p: string) => /^\+?\d{10,14}$/.test(p.replace(/\s/g, ""));

const kindToApi: Record<string, string> = {
  "Answer a survey": "survey",
  "Test an app": "app",
  "Write a review": "review",
  "Share a post": "share",
  "Something else": "other",
};

export default function SponsorFormInline({ initialMe }: { initialMe?: { name: string } | null }) {
  const router = useRouter();
  const [me, setMe] = useState(initialMe ?? null);
  const [step, setStep] = useState<Step>(initialMe ? "ready" : "phone");

  // acct fields — phone based
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  // mode
  const [mode, setMode] = useState<Mode>("task");

  // task fields
  const [kind, setKind] = useState("Answer a survey");
  const [title, setTitle] = useState("");
  const [steps, setSteps] = useState("");

  // free meal fields
  const [eventName, setEventName] = useState("");
  const [freeMealRestaurant, setFreeMealRestaurant] = useState("");
  const [donorMessage, setDonorMessage] = useState("");

  // shared
  const [meals, setMeals] = useState<string>("");
  const [reward, setReward] = useState<string>("1500");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [posted, setPosted] = useState(false);

  useEffect(() => {
    function checkSession() {
      fetch("/api/me").then((r) => r.json()).then((d) => {
        if (d.user) { setMe({ name: d.user.name }); setStep("ready"); }
        else { setMe(null); setStep("phone"); }
      }).catch(() => {});
    }
    checkSession();
    // Re-check whenever the tab becomes visible again (e.g. after logging out in another tab)
    document.addEventListener("visibilitychange", checkSession);
    return () => document.removeEventListener("visibilitychange", checkSession);
  }, []);

  const n = Number(meals) || 0;
  const r = Number(reward) || 0;
  const fee = r >= MEAL_PRICE_MIN ? platformFee(r) : 0;
  const totalRewards = n * r;
  const grandTotal = totalRewards + (n > 0 && r >= MEAL_PRICE_MIN ? fee : 0);
  const payout = r >= MEAL_PRICE_MIN ? cashPayout(r) : 0;
  const cleanPhone = phone.replace(/\s/g, "");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");

    if (step === "phone") {
      if (!phoneOk(cleanPhone)) { setErr("Enter a valid phone number."); return; }
      setBusy(true);
      // Check if account exists by trying login route probe — use check via login attempt
      // Instead: just show login/signup options based on what user picks
      // We attempt login; if it fails with wrong details we know account exists
      // Simpler: show both name + password fields — if account exists they log in, if not they sign up
      setBusy(false);
      setStep("new"); // show unified name + password form
      return;
    }

    if (step === "login") {
      setBusy(true);
      const res = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cleanPhone, password }),
      });
      const d = await res.json();
      setBusy(false);
      if (!res.ok) { setErr(d.error || "Could not log you in."); return; }
      setMe({ name: d.name }); router.refresh(); setStep("ready");
      return;
    }

    if (step === "new") {
      if (!name.trim()) { setErr("Enter your name."); return; }
      if (password.length < 6) { setErr("Password must be 6 or more characters."); return; }
      setBusy(true);
      // Try login first — if the account exists, log in
      const loginRes = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cleanPhone, password }),
      });
      if (loginRes.ok) {
        const d = await loginRes.json();
        setBusy(false);
        setMe({ name: d.name }); router.refresh(); setStep("ready");
        return;
      }
      // Otherwise create account
      const signupRes = await fetch("/api/auth/signup", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone: cleanPhone, password }),
      });
      const d = await signupRes.json();
      setBusy(false);
      if (!signupRes.ok) { setErr(d.error || "Could not create your account."); return; }
      setMe({ name: d.name }); router.refresh(); setStep("ready");
      return;
    }

    // Post task / free meal
    if (!n || n < 1) { setErr("Enter how many people you want to reward."); return; }
    if (r < MEAL_PRICE_MIN) { setErr(`Minimum reward is ${naira(MEAL_PRICE_MIN)} per person.`); return; }
    if (mode === "task") {
      if (kind === "Something else" && !title.trim()) { setErr("Add a task title."); return; }
      if (!steps.trim()) { setErr("Describe the steps people should follow."); return; }
    }
    if (mode === "freemeal") {
      if (!eventName.trim()) { setErr("Add an event name."); return; }
      if (!freeMealRestaurant.trim()) { setErr("Say which restaurant will serve the meals."); return; }
    }

    setBusy(true);
    try {
      const body = mode === "freemeal"
        ? {
            kind: "freemeal",
            title: eventName,
            steps: "Free meal. No task required. Show your CHOP code at the restaurant to collect your meal.",
            minutes: 1, meals: n, rewardPerPerson: r,
            isFree: true, eventName, freeMealRestaurant, donorMessage,
          }
        : {
            kind: kindToApi[kind] || "other",
            title: kind === "Something else" ? title : kind,
            steps, minutes: 10, meals: n, rewardPerPerson: r, isFree: false,
          };

      const res2 = await fetch("/api/business/tasks", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const d2 = await res2.json();
      setBusy(false);
      if (!res2.ok) { setErr(d2.error || "Something went wrong."); return; }
      if (d2.paymentUrl) { window.location.href = d2.paymentUrl; return; }
      setPosted(true);
    } catch {
      setBusy(false);
      setErr("Something went wrong. Check your network and try again.");
    }
  }

  if (posted) {
    return (
      <form className="fc">
        <h3 style={{ marginTop: 0 }}>Received</h3>
        <p style={{ color: "#566860" }}>We are reviewing it now. It goes live once we confirm payment with you.</p>
        <a className="btn dark" href="/dashboard" style={{ marginTop: 14 }}>Go to my dashboard</a>
      </form>
    );
  }

  const btnLabel = busy ? "Please wait..."
    : step === "phone" ? "Continue"
    : step === "new" || step === "login" ? "Continue"
    : mode === "freemeal" ? "Post free meal"
    : "Post task";

  return (
    <form className="fc" id="sForm" onSubmit={onSubmit} noValidate>

      {/* Not logged in — phone + name + password */}
      {step !== "ready" && (
        <div id="acctFields">
          <label htmlFor="se">Phone number</label>
          <input
            id="se"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="0803 000 0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            readOnly={step === "new" || step === "login"}
          />
          {(step === "new") && (
            <>
              <p className="note">
                Enter your name and a password. If you already have an account, just enter your password and we will log you in.{" "}
                <button type="button" className="lnk" onClick={() => { setStep("phone"); setName(""); setPassword(""); }}>
                  Use a different number
                </button>
              </p>
              <label htmlFor="sn">Your name</label>
              <input id="sn" autoComplete="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
            </>
          )}
          {(step === "new" || step === "login") && (
            <div>
              <label htmlFor="sp">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  id="sp"
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="6 or more characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: 52 }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
                  background: "none", border: "none", cursor: "pointer",
                  color: "#566860", fontSize: ".85rem", fontWeight: 600, padding: 0,
                }}>
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Logged in note */}
      {step === "ready" && me && (
        <p className="note" id="sNote" style={{ marginTop: 10 }}>
          Posting as {me.name}.
        </p>
      )}
      {step === "phone" && (
        <p className="note" id="sNote" style={{ marginTop: 10 }}>
          Start with your phone number. We will find your account or create one for you.
        </p>
      )}

      {/* Task / free meal fields */}
      {(step === "new" || step === "ready") && (
        <div id="taskFields">
          <label htmlFor="smode">Category</label>
          <select id="smode" value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            <option value="task">Task with reward</option>
            <option value="freemeal">Free meal gift</option>
          </select>

          {mode === "task" && (
            <>
              <label htmlFor="st">What should people do?</label>
              <select id="st" value={kind} onChange={(e) => setKind(e.target.value)}>
                <option>Answer a survey</option>
                <option>Test an app</option>
                <option>Write a review</option>
                <option>Share a post</option>
                <option>Something else</option>
              </select>
              {kind === "Something else" && (
                <>
                  <label htmlFor="sti">Task title</label>
                  <input id="sti" placeholder="e.g. Name our new product" value={title} onChange={(e) => setTitle(e.target.value)} />
                </>
              )}
              <label htmlFor="so">Steps people should follow</label>
              <textarea id="so" placeholder="What should people do, and what proof should they send?"
                value={steps} onChange={(e) => setSteps(e.target.value)} />
              <p className="note">Tasks must be doable on a phone. No physical errands or cash handling.</p>
            </>
          )}

          {mode === "freemeal" && (
            <>
              <label htmlFor="fen">Event name</label>
              <input id="fen" placeholder="e.g. My birthday feast, Company anniversary"
                value={eventName} onChange={(e) => setEventName(e.target.value)} />
              <label htmlFor="fre">Which restaurant will serve the meals?</label>
              <input id="fre" placeholder="e.g. Mama Put Kitchen, Yaba, Lagos"
                value={freeMealRestaurant} onChange={(e) => setFreeMealRestaurant(e.target.value)} />
              <label htmlFor="fdm">
                Your message <span style={{ fontWeight: 400, color: "#566860" }}>(optional)</span>
              </label>
              <textarea id="fdm" placeholder="e.g. Happy to share this meal with you. Eat well!"
                value={donorMessage} onChange={(e) => setDonorMessage(e.target.value)} />
              <p className="note">People collect their meal by showing the CHOP code at the restaurant.</p>
            </>
          )}

          <label htmlFor="srv">{mode === "freemeal" ? "Meal value per person" : "Reward per person"}</label>
          <select id="srv" value={reward} onChange={(e) => setReward(e.target.value)}>
            {REWARD_OPTIONS.map((v) => <option key={v} value={v}>{naira(v)}</option>)}
          </select>
          {mode === "task" && payout > 0 && (
            <p className="note">Recipients get the full {naira(r)}. Cash option gives {naira(payout)}.</p>
          )}

          <label htmlFor="sn2">{mode === "freemeal" ? "How many people will you feed?" : "How many people?"}</label>
          <input id="sn2" type="number" inputMode="numeric" min="1" placeholder="Minimum 1"
            value={meals} onChange={(e) => setMeals(e.target.value)} />

          <div className="total">
            <div className="ln">
              <span>{mode === "freemeal" ? "Meals" : "Rewards"} ({n} x {naira(r)})</span>
              <span>{naira(totalRewards)}</span>
            </div>
            <div className="ln"><span>Platform fee</span><span>{naira(n > 0 ? fee : 0)}</span></div>
            <div className="ln big"><span>Total</span><b>{naira(grandTotal)}</b></div>
          </div>
        </div>
      )}

      <button className="btn dark" id="sBtn" type="submit" disabled={busy}>{btnLabel}</button>
      <div className="err" id="sErr" role="alert">{err}</div>
    </form>
  );
}
