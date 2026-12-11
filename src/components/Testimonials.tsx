const ROW1 = [
  { name: "Tunde A.", role: "Student, Lagos", text: "I did a 5-minute survey and got a free plate of jollof. I literally just answered questions on my phone. This is real." },
  { name: "Blessing O.", role: "Undergraduate, Ibadan", text: "Shared a post on my story and got a meal code the same day. Went to Campus Bukka and chowed. No stress." },
  { name: "FreshBite Foods", role: "Food brand, Lagos", text: "We got 40 genuine survey responses in 2 days. Every person sent their completion ID. Much cheaper than Google ads." },
  { name: "Emeka D.", role: "Job seeker, Abuja", text: "Left a review for a shop near me and got ₦1,500 meal ticket. Food is expensive right now. This actually helped." },
  { name: "GadgetHub NG", role: "Electronics shop", text: "Our Google reviews went from 3 to 47 in one week. Real people, real feedback. Worth every naira." },
  { name: "Chinwe P.", role: "Corper, Port Harcourt", text: "My sponsor paid for my birthday gig meals. 20 people ate at the restaurant. Everyone was shocked it was free." },
];

const ROW2 = [
  { name: "RideNaija", role: "Transport startup", text: "ChopTask gave us real student data we could not have gotten any other way. The proof system means no fake responses." },
  { name: "Adaeze M.", role: "Recent graduate, Enugu", text: "I was broke and saw ChopTask on Twitter. Did a task, got the code, went to eat. I told 10 people about it." },
  { name: "Bloom Skincare", role: "Beauty brand, Lagos", text: "100 people shared our launch post in 3 days. The reach was incredible. We will post more tasks this month." },
  { name: "Segun F.", role: "Mechanic, Yaba", text: "My boss funded a meal for the whole team after we hit our target. Used ChopTask Free Meal. Everyone was happy." },
  { name: "KoboWise", role: "Fintech startup", text: "We got 25 real testers for our savings app. Screenshots came in fast. The admin dashboard made reviewing easy." },
  { name: "Fatima K.", role: "Market trader, Kano", text: "My daughter told me about ChopTask. I funded 10 free meals for people near my stall. Good for business and community." },
];

function TestimonialCard({ name, role, text }: { name: string; role: string; text: string }) {
  return (
    <div style={{
      background: "var(--surface)",
      border: "2px solid var(--line)",
      borderRadius: 18,
      padding: "18px 20px",
      minWidth: 280,
      maxWidth: 320,
      flexShrink: 0,
      display: "flex",
      flexDirection: "column",
      gap: 10,
    }}>
      <p style={{
        margin: 0,
        fontSize: ".92rem",
        color: "var(--text)",
        lineHeight: 1.55,
        flex: 1,
      }}>
        &ldquo;{text}&rdquo;
      </p>
      <div>
        <div style={{ fontWeight: 700, fontSize: ".9rem" }}>{name}</div>
        <div style={{ fontSize: ".82rem", color: "var(--muted)" }}>{role}</div>
      </div>
    </div>
  );
}

function MarqueeRow({ items, reverse = false }: { items: typeof ROW1; reverse?: boolean }) {
  // Duplicate the array so the scroll loops seamlessly
  const doubled = [...items, ...items];
  return (
    <div style={{ overflow: "hidden", width: "100%" }}>
      <div style={{
        display: "flex",
        gap: 16,
        width: "max-content",
        animation: `marquee${reverse ? "Rev" : ""} 40s linear infinite`,
      }}>
        {doubled.map((item, i) => (
          <TestimonialCard key={i} {...item} />
        ))}
      </div>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section style={{ padding: "56px 0", overflow: "hidden" }}>
      <div className="wrap" style={{ marginBottom: 32 }}>
        <h2>What people are saying</h2>
        <p className="sub">Task doers, businesses, and givers across Nigeria.</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <MarqueeRow items={ROW1} />
        <MarqueeRow items={ROW2} reverse />
      </div>

      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        @keyframes marqueeRev {
          from { transform: translateX(-50%); }
          to   { transform: translateX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          [style*="marquee"] { animation: none !important; }
        }
      `}</style>
    </section>
  );
}
