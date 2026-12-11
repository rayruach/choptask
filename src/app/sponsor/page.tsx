import { getSessionUser } from "@/lib/auth";
import SponsorFormInline from "@/components/SponsorFormInline";

export default async function SponsorPage() {
  const user = await getSessionUser();
  const me = user?.type === "business" ? { name: user.name } : null;
  return (
    <main className="wrap" style={{ paddingTop: 40, paddingBottom: 80, maxWidth: 720 }}>
      <div className="sponsor" style={{ gridTemplateColumns: "1fr" }}>
        <div>
          <h2>Post a task or fund free meals</h2>
          <p>Anyone can give. Post a task people complete for a reward, or fund free meals at a restaurant you choose.</p>
          {me && <p className="note" style={{ color: "rgba(244,247,238,.82)" }}>Posting as {me.name}.</p>}
        </div>
        <SponsorFormInline initialMe={me} />
      </div>
    </main>
  );
}
