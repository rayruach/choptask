"use client";
import { useState } from "react";

const FAQS = [
  {
    q: "Is this real? Do I actually get food?",
    a: "Yes. You complete a task, your proof is checked by the poster, and once approved you get a unique CHOP code. You walk into any partner restaurant, show the code, and eat. The poster paid for your meal upfront before the task even went live.",
  },
  {
    q: "How long does it take to get approved after submitting proof?",
    a: "It depends on the poster. Most businesses check proofs within a few hours. If a poster does not respond within 3 days, your submission is automatically escalated to ChopTask admin who will rule on it.",
  },
  {
    q: "What if my proof is rejected unfairly?",
    a: "You can dispute any rejection directly from your dashboard. ChopTask reviews the evidence and can force-release your reward if the proof is genuine. The poster cannot withhold your money — they paid upfront.",
  },
  {
    q: "Can I take cash instead of a meal?",
    a: "Yes. When a reward is approved you choose: get a meal ticket (valid 7 days at any partner restaurant) or cash out the full reward amount to your bank account via instant transfer.",
  },
  {
    q: "How do I post a task as a business?",
    a: "Go to Post a task, fill in what you need people to do and how many people, choose the reward per person, and pay. Your task goes live after a quick review. You approve or reject each proof from your dashboard.",
  },
  {
    q: "What is a free meal gift?",
    a: "Instead of a task, you can fund free meals at a specific restaurant — no task required. People claim one meal each by showing a CHOP code. Great for birthdays, company events, or just feeding people near you.",
  },
  {
    q: "Can I send a private meal to one specific person?",
    a: "Yes. Go to any restaurant on the Where to eat page, click Send a gift meal, pay, and you get a shareable GIFT link. Send it via WhatsApp or SMS. Only the person with the link can use it.",
  },
  {
    q: "Is my payment safe?",
    a: "All payments go through Paystack, which is PCI-compliant and licensed by the CBN. ChopTask never stores your card details. If a task is never completed, your money stays in the system and can be refunded.",
  },
  {
    q: "How do I list my restaurant?",
    a: "Go to Where to eat and click List your restaurant. Fill in your details and we will call you to verify. Once verified, your restaurant appears in the platform and starts receiving meal code redemptions.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section style={{ padding: "56px 0" }}>
      <div className="wrap" style={{ maxWidth: 720 }}>
        <h2>Common questions</h2>
        <p className="sub">Everything you need to know before you start.</p>

        <div style={{ display: "grid", gap: 2, marginTop: 24 }}>
          {FAQS.map((item, i) => (
            <div
              key={i}
              style={{
                background: "var(--surface)",
                borderRadius: open === i ? 16 : 12,
                overflow: "hidden",
                boxShadow: "0 2px 0 var(--line)",
                transition: "border-radius .2s",
              }}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                style={{
                  width: "100%",
                  background: "none",
                  border: "none",
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  cursor: "pointer",
                  textAlign: "left",
                  font: "inherit",
                  touchAction: "manipulation",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: ".95rem", lineHeight: 1.3 }}>
                  {item.q}
                </span>
                <span style={{
                  fontSize: "1.3rem",
                  color: "var(--muted)",
                  flexShrink: 0,
                  transition: "transform .2s",
                  transform: open === i ? "rotate(45deg)" : "none",
                  display: "inline-block",
                }}>
                  +
                </span>
              </button>
              {open === i && (
                <div style={{
                  padding: "0 20px 18px",
                  fontSize: ".92rem",
                  color: "var(--muted)",
                  lineHeight: 1.6,
                  borderTop: "1px solid var(--line)",
                  paddingTop: 14,
                }}>
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        <p style={{ marginTop: 28, color: "var(--muted)", fontSize: ".9rem" }}>
          Still have questions?{" "}
          <a href="mailto:choptask@gmail.com" style={{ color: "var(--forest)", fontWeight: 700 }}>
            Email us
          </a>{" "}
          or use the Help button at the bottom right.
        </p>
      </div>
    </section>
  );
}
