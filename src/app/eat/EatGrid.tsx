"use client";
import { useState } from "react";
import Link from "next/link";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import ListRestaurantButton from "./ListRestaurantButton";

type RestaurantItem = {
  id: number; slug: string; name: string; state: string; city: string;
  area: string; address: string; phone: string | null;
  cuisine: string; hours: string; meal: string; services: string;
};

export default function EatGrid({ restaurants }: { restaurants: RestaurantItem[] }) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState("All states");

  const list = restaurants.filter((r) => {
    const q = query.toLowerCase();
    const matchQuery = !q || (r.name + r.area + r.cuisine).toLowerCase().includes(q);
    const matchState = state === "All states" || r.state === state;
    return matchQuery && matchState;
  });

  return (
    <>
      <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr", marginBottom: 24, marginTop: 8 }}>
        <input
          type="search"
          placeholder="Search by name, area or cuisine..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search restaurants"
        />
        <select value={state} onChange={(e) => setState(e.target.value)}>
          <option>All states</option>
          {NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <p className="sub" style={{ marginBottom: 16 }}>
        {list.length} restaurant{list.length === 1 ? "" : "s"}
        {state !== "All states" ? ` in ${state}` : ""}
      </p>

      <div className="rgrid">
        {list.length ? list.map((r) => {
          const svcs = r.services.split(",");
          const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name + ", " + r.address + ", " + r.area + ", " + r.city)}`;
          return (
            <article className="rc" key={r.id}>
              <div className="rbody">
                <h3>{r.name}</h3>
                <p className="by">{r.area}, {r.city}, {r.state}</p>
                <p className="by">{r.address}</p>
                {r.phone && (
                  <p className="by">
                    <a href={`tel:${r.phone}`} style={{ color: "inherit" }}>{r.phone}</a>
                  </p>
                )}
                <div className="pills" style={{ margin: "8px 0" }}>
                  {svcs.map((s) => <span key={s}>{s}</span>)}
                </div>
                <p className="by">Open {r.hours}</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
                  <Link href={`/eat/${r.slug}`} className="btn sm dark">View restaurant</Link>
                  <a href={mapsUrl} target="_blank" rel="noopener" className="btn sm out">Map</a>
                </div>
              </div>
            </article>
          );
        }) : (
          <p className="empty">No restaurants found. Try a different state or search.</p>
        )}
      </div>

      <p style={{ marginTop: 32 }}>
        <ListRestaurantButton />
      </p>
    </>
  );
}
