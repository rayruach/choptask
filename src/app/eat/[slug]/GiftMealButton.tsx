"use client";
import { useState } from "react";
import { MEAL_PRICE_MIN, platformFee } from "@/lib/constants";

type MenuItem = { name: string; price: number };
type Restaurant = { id: number; name: string };

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

export default function GiftMealButton({
  restaurant,
  menu,
}: {
  restaurant: Restaurant;
  menu: MenuItem[];
}) {
  const [open, setOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [recipientHint, setRecipientHint] = useState("");
  const [message, setMessage] = useState("");
  const [selectedMeal, setSelectedMeal] = useState(menu[0]?.name || "");
  const [customMeal, setCustomMeal] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const mealName = selectedMeal === "other" ? customMeal : selectedMeal;
  const basePrice = selectedMeal === "other"
    ? Number(customPrice) || 0
    : menu.find((m) => m.name === selectedMeal)?.price || 0;
  const fee = basePrice >= MEAL_PRICE_MIN ? platformFee(basePrice) : 0;
  const total = basePrice + fee;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!senderName.trim()) { setErr("Add your name."); return; }
    if (!mealName.trim()) { setErr("Pick a meal."); return; }
    if (basePrice < MEAL_PRICE_MIN) { setErr(`Minimum meal value is ${naira(MEAL_PRICE_MIN)}.`); return; }

    setBusy(true);
    try {
      const r = await fetch("/api/gift/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantId: restaurant.id,
          mealName,
          mealValue: basePrice,
          senderName,
          senderPhone,
          message,
          recipientHint,
        }),
      });
      const d = await r.json();
      setBusy(false);
      if (!r.ok) { setErr(d.error || "Something went wrong."); return; }
      window.location.href = d.paymentUrl;
    } catch {
      setBusy(false);
      setErr("Something went wrong. Check your network.");
    }
  }

  if (!open) {
    return (
      <button className="btn" onClick={() => setOpen(true)}>
        Send a gift meal
      </button>
    );
  }

  return (
    <form className="fc" onSubmit={send} noValidate style={{ background: "var(--paper)", borderRadius: 16, padding: 20, marginTop: 0 }}>
      <label htmlFor="gmSender">Your name</label>
      <input id="gmSender" placeholder="e.g. Raymond" value={senderName} onChange={(e) => setSenderName(e.target.value)} />

      <label htmlFor="gmPhone">Your phone <span style={{ fontWeight: 400, color: "#566860" }}>(optional)</span></label>
      <input id="gmPhone" type="tel" inputMode="tel" placeholder="08012345678" value={senderPhone} onChange={(e) => setSenderPhone(e.target.value)} />

      <label htmlFor="gmFor">Who is it for? <span style={{ fontWeight: 400, color: "#566860" }}>(optional)</span></label>
      <input id="gmFor" placeholder="e.g. For Amaka, For my bestie" value={recipientHint} onChange={(e) => setRecipientHint(e.target.value)} />

      <label htmlFor="gmMeal">Choose a meal</label>
      <select id="gmMeal" value={selectedMeal} onChange={(e) => setSelectedMeal(e.target.value)}>
        {menu.map((m) => (
          <option key={m.name} value={m.name}>{m.name} - {naira(m.price)}</option>
        ))}
        <option value="other">Something else (enter below)</option>
      </select>

      {selectedMeal === "other" && (
        <>
          <label htmlFor="gmCustomMeal">Meal name</label>
          <input id="gmCustomMeal" placeholder="e.g. Pepper soup" value={customMeal} onChange={(e) => setCustomMeal(e.target.value)} />
          <label htmlFor="gmCustomPrice">Price ({naira(0).replace("0", "")})</label>
          <input id="gmCustomPrice" type="number" inputMode="numeric" min={MEAL_PRICE_MIN} value={customPrice} onChange={(e) => setCustomPrice(e.target.value)} />
        </>
      )}

      <label htmlFor="gmMsg">Message <span style={{ fontWeight: 400, color: "#566860" }}>(optional)</span></label>
      <textarea id="gmMsg" placeholder="e.g. Happy birthday! Enjoy your meal." value={message} onChange={(e) => setMessage(e.target.value)} />

      {basePrice >= MEAL_PRICE_MIN && (
        <div className="total">
          <div className="ln"><span>Meal</span><span>{naira(basePrice)}</span></div>
          <div className="ln"><span>Platform fee</span><span>{naira(fee)}</span></div>
          <div className="ln big"><span>Total</span><b>{naira(total)}</b></div>
        </div>
      )}

      <div className="err" role="alert">{err}</div>
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn dark" type="submit" disabled={busy} style={{ flex: 1 }}>
          {busy ? "Please wait..." : `Pay ${basePrice >= MEAL_PRICE_MIN ? naira(total) : ""} and send`}
        </button>
        <button type="button" className="btn out" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
