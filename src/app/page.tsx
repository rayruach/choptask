import { db } from "@/lib/db";
import { tasks, restaurants } from "@/lib/schema";
import { desc, eq } from "drizzle-orm";
import TaskGrid from "@/components/TaskGrid";
import RestaurantGrid, { RestaurantGridCompact } from "@/components/RestaurantGrid";
import TaskInspirations from "@/components/TaskInspirations";
import Testimonials from "@/components/Testimonials";
import ImpactCounter from "@/components/ImpactCounter";
import FAQ from "@/components/FAQ";
import { COMPANY } from "@/lib/constants";

export default async function Home() {
  const taskRows = await db.select().from(tasks).where(eq(tasks.status, "live")).orderBy(desc(tasks.createdAt));
  const restRows = await db.select().from(restaurants).where(eq(restaurants.status, "verified"));

  const data = taskRows.map((t) => ({
    id: t.id, kind: t.kind, type: t.type, emoji: t.emoji, title: t.title,
    sponsor: t.sponsor, left: t.mealsLeft, mins: t.minutes, location: t.location,
    isFree: t.isFree === "yes",
  }));

  return (
    <main>
      <header className="hero" id="top">
        <div className="wrap">
          <div>
            <h1>Do a task.<span>Eat for free.</span></h1>
            <p>Brands pay for the meal. You finish a quick task on your phone, get a code, and collect your food at a restaurant near you.</p>
            <div className="cta">
              <a className="btn" href="#tasks">Do a task</a>
              <a className="btn ghost" href="/post">Post a task</a>
            </div>
          </div>
          <div className="big" aria-label="Example meal ticket">
            <div className="sticker">Free</div>
            <div className="top"><span>Meal ticket</span><span>Valid 7 days</span></div>
            <h3>Jollof rice and chicken</h3>
            <div className="where">Redeem at Campus Bukka</div>
            <div className="perf"></div>
            <div className="code">CHOP-7K2Q</div>
            <div className="bars"></div>
            <small>Earned by finishing a 5-minute survey</small>
          </div>
        </div>
      </header>
      <div className="edge" aria-hidden="true"></div>

      <ImpactCounter />

      <section id="how">
        <div className="wrap">
          <h2>Four steps to a full plate</h2>
          <p className="sub">No begging, no forms that go nowhere. Just a small job and a real meal.</p>
          <ol className="steps">
            <li><b>1</b><h3>Pick a task</h3><p>Surveys, app tests, reviews, shares. Most take under 10 minutes.</p></li>
            <li><b>2</b><h3>Finish it</h3><p>Send your proof. We check it fast.</p></li>
            <li><b>3</b><h3>Get your code</h3><p>A unique meal code shows on your screen.</p></li>
            <li><b>4</b><h3>Go chop</h3><p>Show the code at a partner restaurant and eat.</p></li>
          </ol>
        </div>
      </section>

      <section id="tasks" style={{ paddingTop: 8 }}>
        <div className="wrap">
          <h2>Tasks open now</h2>
          <p className="sub">Each task is paid for by a sponsor. Pick one and earn a free meal.</p>
          <TaskGrid tasks={data} freeMealsLink="/free-meals" />
        </div>
      </section>

      <TaskInspirations />

      <Testimonials />

      <FAQ />

      <section style={{ paddingTop: 8 }} id="restaurants">
        <div className="wrap">
          <h2>Where to redeem</h2>
          <p className="sub">Pick your city and show your meal code at any of these places.</p>
          <RestaurantGridCompact restaurants={restRows.map((r) => ({ ...r }))} />
        </div>
      </section>

      <section id="sponsor">
        <div className="wrap">
          <div className="sponsor" style={{ gridTemplateColumns: "1fr", maxWidth: 640, margin: "0 auto" }}>
            <div>
              <h2>Post a task or fund free meals</h2>
              <p>Anyone can give on ChopTask. Post a task people complete for a reward, or simply fund free meals for people near a restaurant you choose.</p>
              <ul>
                <li>Task with reward: people complete it and earn a meal or cash</li>
                <li>Free meal gift: you fund meals at a specific restaurant, no task needed</li>
                <li>Top givers get recognised on <a href="/giveaways" style={{ color: "var(--yellow)" }}>the Free Meals page</a></li>
              </ul>
              <a className="btn" href="/post" style={{ marginTop: 24, display: "inline-flex" }}>
                Post a task or free meal
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="about">
        <div className="wrap">
          <h2>About ChopTask</h2>
          <p className="sub">A simple idea: small tasks get done, and people eat.</p>
          <div className="abt">
            <div>
              <p>Many businesses need small things done: survey answers, app testing, honest reviews and shares. Many people in Nigeria, especially students, need a meal. ChopTask connects the two.</p>
              <p>A business posts a task and pays for the meals. People finish the task on their phones, get a meal code, and collect their food at a partner restaurant, or take cash instead. Restaurants get new customers.</p>
              <p>ChopTask is run by {COMPANY} in Lagos. We review every task before it goes live and verify every restaurant before it is listed.</p>
            </div>
            <div>
              <h3 style={{ fontSize: "1.25rem" }}>Contact</h3>
              <p><b>{COMPANY}</b><br />11 Ogidi Street, River Valley Estate, Ojudu, Berger, Lagos State, Nigeria</p>
              <p>Email: <a href="mailto:choptask@gmail.com">choptask@gmail.com</a><br />Phone: <a href="tel:+2348160760476">08160760476</a></p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
