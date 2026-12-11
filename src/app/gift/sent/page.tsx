"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function GiftSentPage() {
  return <Suspense><GiftSentInner /></Suspense>;
}

function GiftSentInner() {
  const code = useSearchParams().get("code") || "";
  const [copied, setCopied] = useState(false);
  const appUrl = typeof window !== "undefined" ? window.location.origin : "";
  const link = `${appUrl}/gift/${code}`;

  function copy() {
    navigator.clipboard.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2500); });
  }

  return (
    <main className="wrap page" style={{ textAlign: "center", maxWidth: 480 }}>
      <div style={{ fontSize: "3rem", marginBottom: 16 }}>&#127873;</div>
      <h2>Gift meal sent!</h2>
      <p className="sub">Your payment is confirmed. Share this link with the person you are treating.</p>

      <div style={{
        background: "var(--surface)", borderRadius: 16, padding: 20,
        boxShadow: "0 2px 0 var(--line)", margin: "24px 0",
      }}>
        <div style={{
          font: "800 1.5rem var(--display)", letterSpacing: ".08em",
          color: "var(--forest)", marginBottom: 12,
        }}>
          {code}
        </div>
        <input
          readOnly
          value={link}
          style={{ marginBottom: 12 }}
          onFocus={(e) => e.target.select()}
        />
        <button className="btn dark" style={{ width: "100%" }} onClick={copy}>
          {copied ? "Copied!" : "Copy link to share"}
        </button>
      </div>

      <p className="note">
        The recipient opens this link, sees your gift message, and shows the code at the restaurant.
        The gift is valid for 30 days.
      </p>

      <p style={{ marginTop: 20 }}>
        <a className="lnk" href="/">Back to ChopTask</a>
      </p>
    </main>
  );
}
