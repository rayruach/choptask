"use client";
import { useState } from "react";
import Link from "next/link";
import { NIGERIAN_STATES } from "@/lib/nigeria";

type Task = {
  id: number; kind: string; type: string; emoji: string;
  title: string; sponsor: string; left: number; mins: number;
  location?: string | null; state?: string | null;
  isFree: boolean; rewardPerPerson: number; eventName?: string | null;
};

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");
const PAGE = 12;

const TYPES = ["All types", "Survey", "App test", "Review", "Share", "Free Meal", "Gig", "Other"];

export default function AllTasksGrid({ tasks }: { tasks: Task[] }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All types");
  const [state, setState] = useState("All states");
  const [shown, setShown] = useState(PAGE);

  const filtered = tasks.filter((t) => {
    const q = query.toLowerCase();
    const matchQuery = !q || (t.title + t.sponsor + (t.location || "")).toLowerCase().includes(q);
    const matchType = type === "All types"
      ? true
      : type === "Free Meal"
      ? t.isFree
      : t.type === type;
    const matchState = state === "All states" || t.state === state;
    return matchQuery && matchType && matchState;
  });

  const list = filtered.slice(0, shown);
  const remaining = filtered.length - shown;

  return (
    <>
      {/* Search + filters */}
      <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr", marginBottom: 24, marginTop: 8 }}>
        <input
          type="search"
          placeholder="Search tasks, sponsors..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShown(PAGE); }}
          aria-label="Search tasks"
        />
        <div style={{ display: "grid", gap: 10, gridTemplateColumns: "1fr 1fr" }}>
          <select value={type} onChange={(e) => { setType(e.target.value); setShown(PAGE); }}>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select value={state} onChange={(e) => { setState(e.target.value); setShown(PAGE); }}>
            <option>All states</option>
            {NIGERIAN_STATES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Results count */}
      <p className="sub" style={{ marginBottom: 16 }}>
        {filtered.length} task{filtered.length === 1 ? "" : "s"} found
        {state !== "All states" ? ` in ${state}` : ""}
        {type !== "All types" ? ` · ${type}` : ""}
      </p>

      {/* Task grid */}
      <div className="tasks">
        {list.length ? list.map((t) => (
          <article className="tk" key={t.id}>
            <div className={`stub k-${t.kind}`} aria-hidden="true">{t.emoji}</div>
            <div className="tb">
              <h3>{t.isFree ? (t.eventName || t.title) : t.title}</h3>
              <div className="by">By {t.sponsor}</div>
              <div className="pills">
                {t.isFree
                  ? <span style={{ background: "#FFE08A", fontWeight: 700 }}>Free meal</span>
                  : <><span>{t.mins} min</span><span>{naira(t.rewardPerPerson)}</span></>
                }
                <span>{t.left} left</span>
                {t.state && <span>{t.state}</span>}
              </div>
              <Link className="btn sm" href={`/task/${t.id}`}>
                {t.isFree ? "Claim free meal" : "Do this task"}
              </Link>
            </div>
          </article>
        )) : (
          <p className="empty" style={{ gridColumn: "1/-1" }}>
            No tasks match your filters. Try clearing the search or picking a different state.
          </p>
        )}
      </div>

      {remaining > 0 && (
        <p style={{ textAlign: "center", marginTop: 26 }}>
          <button className="btn out" onClick={() => setShown(shown + PAGE)}>
            See more ({remaining} more)
          </button>
        </p>
      )}
    </>
  );
}
