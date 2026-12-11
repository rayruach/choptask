"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function GiftPage() {
  return <Suspense><GiftInner /></Suspense>;
}

function GiftInner() {
  const status = useSearchParams().get("status");
  if (status === "failed") {
    return (
      <main className="wrap page" style={{ textAlign: "center" }}>
        <div style={{ fontSize: "3rem", marginBottom: 16 }}>&#9888;&#65039;</div>
        <h2>Payment did not complete</h2>
        <p className="sub">Your gift meal was not sent. No money was taken. You can try again.</p>
        <Link className="btn dark" href="/eat" style={{ marginTop: 20, display: "inline-flex" }}>
          Find a restaurant and try again
        </Link>
      </main>
    );
  }
  return (
    <main className="wrap page" style={{ textAlign: "center" }}>
      <h2>Gift a meal</h2>
      <p className="sub">Pick a restaurant, choose a meal, pay, and share the link with whoever you are treating.</p>
      <Link className="btn dark" href="/eat" style={{ marginTop: 20, display: "inline-flex" }}>
        Find a restaurant
      </Link>
    </main>
  );
}
