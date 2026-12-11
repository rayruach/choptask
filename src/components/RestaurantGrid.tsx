"use client";
import { useState } from "react";

export type RestaurantItem = {
  id: number; name: string; city: string; area: string; address: string;
  phone: string | null; cuisine: string; hours: string; meal: string;
  emoji: string; services: string;
};

function RestaurantCard({ r }: { r: RestaurantItem }) {
  const svcs = r.services.split(",");
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name + ", " + r.address + ", " + r.area + ", " + r.city)}`;
  return (
    <article className="rc">
      <div className="rbody">
        <h3>{r.name}</h3>
        <p className="by">{r.address}, {r.area}, {r.city}</p>
        {r.phone && (
          <p className="by">
            <a href={`tel:${r.phone}`} style={{ color: "inherit" }}>{r.phone}</a>
          </p>
        )}
        <div className="pills" style={{ margin: "8px 0" }}>
          {svcs.map((s) => <span key={s}>{s}</span>)}
        </div>
        <p className="by">Open {r.hours}</p>
        <a className="lnk" href={mapsUrl} target="_blank" rel="noopener">View on the map</a>
      </div>
    </article>
  );
}

// Compact version used on the homepage — city chips, simple cards, max 3
export function RestaurantGridCompact({ restaurants }: { restaurants: RestaurantItem[] }) {
  const cities = Array.from(new Set(restaurants.map((r) => r.city)));
  const [city, setCity] = useState(cities[0] ?? "");

  const list = restaurants.filter((r) => r.city === city).slice(0, 3);

  if (restaurants.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "32px 0" }}>
        <p className="sub" style={{ marginBottom: 16 }}>
          No partner restaurants yet. We are onboarding them now.
        </p>
        <a className="btn out sm" href="/eat/apply">List your restaurant</a>
      </div>
    );
  }

  return (
    <>
      {/* City chips — stays clean with many cities since it scrolls horizontally */}
      <div className="chips" style={{ marginBottom: 20 }}>
        {cities.map((c) => (
          <button
            key={c}
            className={`chip ${city === c ? "on" : ""}`}
            onClick={() => setCity(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Slim horizontal cards */}
      <div style={{ display: "grid", gap: 12 }}>
        {list.length ? list.map((r) => {
          const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.name + ", " + r.address + ", " + r.area + ", " + r.city)}`;
          return (
            <div key={r.id} style={{
              background: "var(--bg)",
              borderRadius: 14,
              padding: "14px 16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              flexWrap: "wrap",
              boxShadow: "0 2px 0 var(--line)",
            }}>
              <div>
                <strong style={{ display: "block" }}>{r.name}</strong>
                <span className="by">{r.area} &middot; Open {r.hours}</span>
              </div>
              <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                {r.phone && (
                  <a href={`tel:${r.phone}`} className="btn sm out" style={{ fontSize: ".82rem" }}>Call</a>
                )}
                <a href={mapsUrl} target="_blank" rel="noopener" className="btn sm out" style={{ fontSize: ".82rem" }}>Map</a>
              </div>
            </div>
          );
        }) : (
          <p className="empty">No restaurants in {city} yet.</p>
        )}
      </div>

      <p style={{ marginTop: 20 }}>
        <a className="btn out sm" href={`/eat?city=${encodeURIComponent(city)}`}>
          See all in {city}
        </a>
      </p>
    </>
  );
}

// Full version used on /eat — search + city dropdown
export default function RestaurantGrid({
  restaurants,
  showPartnerBtn = false,
  defaultCity,
}: {
  restaurants: RestaurantItem[];
  showPartnerBtn?: boolean;
  defaultCity?: string;
}) {
  const cities = ["All cities", ...Array.from(new Set(restaurants.map((r) => r.city)))];
  const [city, setCity] = useState(
    defaultCity && cities.includes(defaultCity) ? defaultCity : cities[0]
  );
  const [query, setQuery] = useState("");

  const list = restaurants.filter((r) => {
    const matchCity = city === "All cities" || r.city === city;
    const q = query.toLowerCase();
    const matchQuery = !q || (r.name + r.area + r.city).toLowerCase().includes(q);
    return matchCity && matchQuery;
  });

  return (
    <>
      <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr", marginBottom: 20 }}>
        <input
          type="search"
          placeholder="Search by name or area"
          value={query}
          aria-label="Search restaurants"
          onChange={(e) => setQuery(e.target.value)}
        />
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            style={{ flex: "1 1 200px" }}
          >
            {cities.map((c) => <option key={c}>{c}</option>)}
          </select>
          {showPartnerBtn && (
            <a className="btn" href="/eat/apply">List your restaurant</a>
          )}
        </div>
      </div>

      <p className="sub" style={{ marginBottom: 16 }}>
        {list.length} restaurant{list.length === 1 ? "" : "s"}
        {city !== "All cities" ? ` in ${city}` : ""}
      </p>

      <div className="rgrid">
        {list.length ? list.map((r) => <RestaurantCard key={r.id} r={r} />) : (
          <p className="empty">No restaurants match. Try a different city or search.</p>
        )}
      </div>
    </>
  );
}
