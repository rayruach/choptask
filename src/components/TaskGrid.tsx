"use client";
import { useState } from "react";
import Link from "next/link";

export type TaskItem = {
  id: number; kind: string; type: string; emoji: string;
  title: string; sponsor: string; left: number; mins: number;
  location?: string | null; isFree?: boolean;
};

const PAGE = 6;

export default function TaskGrid({
  tasks,
  hideFilter = false,
  showSponsor = false,
  freeMealsLink,
}: {
  tasks: TaskItem[];
  hideFilter?: boolean;
  showSponsor?: boolean;
  freeMealsLink?: string;
}) {
  const [filter, setFilter] = useState("All");
  const [shown, setShown] = useState(PAGE);

  const types = ["All", ...Array.from(new Set(tasks.map((t) => t.type)))];
  const filtered = (hideFilter || filter === "All") ? tasks : tasks.filter((t) => t.type === filter);
  const list = filtered.slice(0, shown);
  const remaining = filtered.length - shown;

  // When "Free Meal" filter is active, show the see-all link instead of pagination
  const isFreeMealFilter = filter === "Free Meal";

  return (
    <>
      {!hideFilter && (
        <div className="chips" role="group" aria-label="Filter tasks">
          {types.map((x) => (
            <button
              key={x}
              className={`chip ${filter === x ? "on" : ""}`}
              aria-pressed={filter === x}
              onClick={() => { setFilter(x); setShown(PAGE); }}
            >
              {x}
            </button>
          ))}
        </div>
      )}

      <div className="tasks">
        {list.length ? list.map((t) => (
          <article className="tk" key={t.id}>
            <div className={`stub k-${t.kind}`} aria-hidden="true">{t.emoji}</div>
            <div className="tb">
              <h3>{t.title}</h3>
              <div className="by">By {t.sponsor}</div>
              <div className="pills">
                {!showSponsor && !t.isFree && <span>{t.mins} min</span>}
                {t.isFree
                  ? <span style={{ background: "#FFE08A", fontWeight: 700 }}>Free meal</span>
                  : <span>{t.left} meal{t.left === 1 ? "" : "s"} left</span>
                }
              </div>
              {showSponsor ? (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
                  <Link className="btn sm" href={`/task/${t.id}`}>
                    {t.isFree ? "🍛 Claim free meal" : "🎁 Enter"}
                  </Link>
                  <a className="btn sm out" href={`/sponsors/${encodeURIComponent(t.sponsor)}`}>
                    See donor
                  </a>
                </div>
              ) : (
                <Link className="btn sm" href={`/task/${t.id}`}>
                  {t.isFree ? "🍛 Claim free meal" : "Do this task"}
                </Link>
              )}
            </div>
          </article>
        )) : (
          <p className="empty">
            {filter === "Free Meal"
              ? "No free meals right now. Check back soon."
              : "No tasks here yet. Try another filter."}
          </p>
        )}
      </div>

      {/* When free meal filter is active, link to the full /free-meals page */}
      {isFreeMealFilter && freeMealsLink && filtered.length > 0 && (
        <p style={{ textAlign: "center", marginTop: 26 }}>
          <a className="btn out" href={freeMealsLink}>
            See all free meals
          </a>
        </p>
      )}

      {/* Normal pagination for non-free-meal filters */}
      {!isFreeMealFilter && remaining > 0 && (
        <p style={{ textAlign: "center", marginTop: 26 }}>
          <button className="btn out" onClick={() => setShown(shown + PAGE)}>
            See more tasks ({remaining} more)
          </button>
        </p>
      )}
    </>
  );
}
