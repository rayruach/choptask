const INSPIRATIONS = [
  { emoji: "🎂", title: "Birthday wishes",     example: "25 people to leave a birthday message for my mum on her post.",             reward: "From \u20A6500 per person" },
  { emoji: "📱", title: "Product testing",     example: "10 people to install my app and send a screenshot of the home screen.",      reward: "From \u20A61,000 per person" },
  { emoji: "📋", title: "Research survey",     example: "50 students to answer my project questionnaire. Takes 7 minutes.",           reward: "From \u20A6500 per person" },
  { emoji: "📣", title: "Social media growth", example: "100 people to follow my new Instagram page and tag two friends.",            reward: "From \u20A6500 per person" },
  { emoji: "⭐", title: "Honest review",       example: "30 customers to leave a Google review for my shop and send a screenshot.",   reward: "From \u20A6800 per person" },
  { emoji: "🎤", title: "Event attendance",    example: "20 people to show up at my brand launch and check in at the door.",          reward: "From \u20A61,500 per person" },
  { emoji: "🔗", title: "Content sharing",     example: "50 people to share my YouTube video on their WhatsApp status.",             reward: "From \u20A6500 per person" },
  { emoji: "🍛", title: "Free meal gift",      example: "Pay for 50 people to eat at a restaurant near you. No task needed.",         reward: "From \u20A6500 per meal" },
];

export default function TaskInspirations() {
  return (
    <section style={{ padding: "56px 0", background: "var(--surface)" }}>
      <div className="wrap">
        <h2>What can you post?</h2>
        <p className="sub">Anyone can fund meals on ChopTask. Here are some ideas to get you started.</p>

        <div style={{
          display: "grid",
          gap: 16,
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
          marginTop: 28,
        }}>
          {INSPIRATIONS.map((item) => (
            <a
              key={item.title}
              href="/post"
              style={{ textDecoration: "none", color: "inherit" }}
            >
              <div style={{
                background: "#FFF3CD",
                border: "2px solid #FFE08A",
                borderRadius: 18,
                padding: "20px 18px 18px",
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}>
                <div style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  background: "#FFE08A",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "1.6rem",
                  flexShrink: 0,
                }}>
                  {item.emoji}
                </div>

                <strong style={{
                  fontSize: "1rem",
                  fontFamily: "var(--display)",
                  letterSpacing: "-.01em",
                  lineHeight: 1.2,
                  color: "#14231C",
                }}>
                  {item.title}
                </strong>

                <p style={{
                  margin: 0,
                  fontSize: ".88rem",
                  color: "#566860",
                  lineHeight: 1.5,
                  flex: 1,
                }}>
                  {item.example}
                </p>

                <div style={{
                  display: "inline-block",
                  background: "#fff",
                  borderRadius: 99,
                  padding: "2px 12px",
                  fontSize: ".8rem",
                  fontWeight: 700,
                  color: "#14231C",
                  alignSelf: "flex-start",
                  border: "1.5px solid #FFE08A",
                }}>
                  {item.reward}
                </div>
              </div>
            </a>
          ))}
        </div>

        <p style={{ textAlign: "center", marginTop: 32 }}>
          <a className="btn dark" href="/post">Post your own task</a>
        </p>
      </div>
    </section>
  );
}
