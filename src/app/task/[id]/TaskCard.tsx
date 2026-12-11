"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

type TaskProps = {
  id: number; kind: string; type: string; emoji: string;
  title: string; sponsor: string; reference: string;
  mealsLeft: number; minutes: number; location: string | null;
  steps: string; isFree: boolean; rewardPerPerson: number;
};

type PosterProps = {
  name: string; phone: string | null; email: string | null;
} | null;

type CardState = "idle" | "accepted" | "completing" | "submitting" | "done";

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

export default function TaskCard({
  task, poster, isOwnTask, existingStatus, existingSubId,
}: {
  task: TaskProps;
  poster: PosterProps;
  isOwnTask: boolean;
  existingStatus: string | null;
  existingSubId: number | null;
}) {
  const router = useRouter();
  const isGig = task.kind === "gig";

  // Determine initial state from existing submission
  const initialState: CardState =
    existingStatus === "pending" || existingStatus === "approved" || existingStatus === "rejected"
      ? "done"
      : "idle";

  const [state, setState] = useState<CardState>(initialState);
  const [proof, setProof] = useState("");
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function pickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setFileDataUrl(result);
      if (file.type.startsWith("image/")) setFilePreview(result);
      else setFilePreview(null);
    };
    reader.readAsDataURL(file);
  }

  async function submit() {
    setErr("");
    if (!task.isFree && !proof.trim() && !fileDataUrl) {
      setErr("Add your proof — a note, link, or upload a photo."); return;
    }
    setBusy(true);
    setState("submitting");
    try {
      let proofText = proof.trim();

      // Upload file to Cloudinary if one was selected
      if (fileDataUrl) {
        const up = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ dataUrl: fileDataUrl }),
        });
        const upData = await up.json();
        if (!up.ok) { setErr(upData.error || "File upload failed."); setBusy(false); setState("completing"); return; }
        proofText = proofText
          ? `${proofText}\n\nAttachment: ${upData.url}`
          : `Attachment: ${upData.url}`;
      }

      if (!proofText && task.isFree) proofText = "Free meal claim";

      const r = await fetch(`/api/tasks/${task.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proof: proofText }),
      });
      const d = await r.json();
      setBusy(false);
      if (!r.ok) {
        setErr(d.error === "not_logged_in" ? "Please log in first." : d.error || "Something went wrong.");
        setState("completing");
        return;
      }
      setState("done");
    } catch {
      setBusy(false);
      setErr("Something went wrong. Check your network.");
      setState("completing");
    }
  }

  // ── Shared card wrapper ──────────────────────────────────────
  const header = (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8, flexWrap: "wrap" }}>
        <span style={{ display: "inline-block", background: "#FFE08A", borderRadius: 99, padding: "2px 12px", fontWeight: 700, fontSize: ".82rem" }}>
          {task.type}
        </span>
        <span style={{ fontSize: ".82rem", color: "var(--muted)", fontWeight: 600 }}>
          {task.reference}
        </span>
      </div>
      <h2 style={{ font: "800 1.4rem/1.1 var(--display)", margin: "10px 0 6px" }}>
        {task.emoji} {task.title}
      </h2>
      <p className="by" style={{ margin: 0 }}>
        By {task.sponsor}
        {!task.isFree && ` · ${task.minutes} min`}
        {` · ${task.mealsLeft} meal${task.mealsLeft === 1 ? "" : "s"} left`}
        {` · `}<span style={{ fontWeight: 700, color: "var(--forest)" }}>{naira(task.rewardPerPerson)}</span>
        {task.location && ` · ${task.location}`}
      </p>
    </div>
  );

  // ── OWN TASK ───────────────────────────────────────────────
  if (isOwnTask) {
    return (
      <div className="card">
        {header}
        <p className="note" style={{ background: "var(--bg)", borderRadius: 14, padding: 14 }}>
          This is your own task. <a className="lnk" href="/dashboard">Go to your dashboard</a> to review submissions.
        </p>
      </div>
    );
  }

  // ── ALREADY SUBMITTED ─────────────────────────────────────
  if (state === "done") {
    return (
      <div className="card">
        {header}
        <div style={{ background: "#BFE5CD", borderRadius: 14, padding: 18, marginTop: 8 }}>
          <p style={{ fontWeight: 700, margin: "0 0 6px", color: "#0A3B2C" }}>
            {task.isFree ? "Claim submitted" : "Proof sent"}
          </p>
          <p style={{ margin: 0, fontSize: ".92rem", color: "#0A3B2C" }}>
            {existingStatus === "approved"
              ? "Your proof was approved. Your reward is in your account."
              : existingStatus === "rejected"
              ? "Your proof was not accepted. You can dispute this from your dashboard."
              : task.isFree
              ? "Your claim is in. The donor will confirm it."
              : "The poster is checking your proof. You will see your reward once approved."}
          </p>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <a className="btn dark" href="/dashboard" style={{ flex: 1, textAlign: "center" }}>Go to my account</a>
          <a className="btn out" href="/#tasks" style={{ flex: 1, textAlign: "center" }}>Find more tasks</a>
        </div>
      </div>
    );
  }

  // ── IDLE — task details + accept ──────────────────────────
  if (state === "idle") {
    return (
      <div className="card">
        {header}
        <div style={{ borderTop: "2px dashed var(--line)", margin: "16px 0", paddingTop: 16 }}>
          <p style={{ fontWeight: 700, marginBottom: 6 }}>
            {task.isFree ? "How it works" : "What to do"}
          </p>
          <p style={{ margin: "0 0 20px", lineHeight: 1.6 }}>{task.steps}</p>
        </div>
        {!task.isFree && (
          <div style={{ background: "var(--bg)", borderRadius: 12, padding: "10px 14px", marginBottom: 16, fontSize: ".9rem" }}>
            Reward: <strong>{naira(task.rewardPerPerson)}</strong> per person as a meal ticket or cash
          </div>
        )}
        <div className="err" role="alert">{err}</div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn dark" style={{ flex: 1 }} onClick={() => setState("accepted")}>
            {task.isFree ? "Claim free meal" : "Accept task"}
          </button>
          <a className="btn out" href="/#tasks" style={{ flex: 1, textAlign: "center" }}>Back</a>
        </div>
      </div>
    );
  }

  // ── ACCEPTED — contact poster + mark complete ──────────────
  if (state === "accepted") {
    const waLink = poster?.phone
      ? `https://wa.me/${poster.phone.replace(/\D/g, "").replace(/^0/, "234")}?text=${encodeURIComponent(`Hi, I want to do your task on ChopTask: ${task.title} (Ref: ${task.reference})`)}`
      : null;
    return (
      <div className="card">
        {header}
        <div style={{ background: "#FFE08A", borderRadius: 14, padding: "12px 16px", marginBottom: 16, fontWeight: 600, fontSize: ".92rem" }}>
          Task accepted. {isGig ? "Contact the poster before you go, then come back and mark it complete." : "Complete the task, then come back and submit your proof."}
        </div>

        {/* Steps reminder */}
        <div style={{ background: "var(--bg)", borderRadius: 12, padding: "12px 14px", marginBottom: 16, fontSize: ".9rem", lineHeight: 1.6 }}>
          {task.steps}
        </div>

        {/* Poster contact */}
        {poster && (poster.phone || poster.email) && (
          <div style={{ marginBottom: 20 }}>
            <p style={{ fontWeight: 700, fontSize: ".9rem", marginBottom: 10 }}>
              {isGig ? "Contact the poster before you go:" : "Questions? Contact the poster:"}
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {poster.phone && (
                <a href={`tel:${poster.phone}`} className="btn sm out">{poster.phone}</a>
              )}
              {waLink && (
                <a href={waLink} target="_blank" rel="noopener" className="btn sm dark">WhatsApp</a>
              )}
              {poster.email && (
                <a href={`mailto:${poster.email}?subject=${encodeURIComponent("ChopTask: " + task.title)}`} className="btn sm out">Email</a>
              )}
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn dark" style={{ flex: 2 }} onClick={() => setState("completing")}>
            {task.isFree ? "Submit claim" : "Mark as completed"}
          </button>
          <button className="btn out" style={{ flex: 1 }} onClick={() => setState("idle")}>Cancel</button>
        </div>
      </div>
    );
  }

  // ── COMPLETING — upload evidence ───────────────────────────
  return (
    <div className="card">
      {header}

      {task.isFree ? (
        <div style={{ background: "var(--bg)", borderRadius: 14, padding: 14, marginBottom: 16, fontSize: ".9rem" }}>
          One tap to claim. Show your CHOP code at the restaurant to collect your free meal.
        </div>
      ) : (
        <>
          <p style={{ fontWeight: 700, marginBottom: 12 }}>Upload your evidence</p>

          {/* File upload area */}
          <div
            onClick={() => fileRef.current?.click()}
            style={{
              border: "2px dashed #cdd6c3", borderRadius: 14, padding: "20px 16px",
              textAlign: "center", cursor: "pointer", marginBottom: 12,
              background: filePreview ? "none" : "var(--bg)",
              overflow: "hidden",
              touchAction: "manipulation",
            }}
          >
            {filePreview ? (
              <img src={filePreview} alt="proof" style={{ maxWidth: "100%", maxHeight: 220, borderRadius: 10, objectFit: "cover" }} />
            ) : fileName ? (
              <div style={{ fontWeight: 600, color: "var(--forest)" }}>{fileName}</div>
            ) : (
              <div style={{ color: "var(--muted)" }}>
                <div style={{ fontSize: "1.8rem", marginBottom: 6 }}>+</div>
                <div style={{ fontSize: ".9rem" }}>Tap to upload photo or file</div>
                <div style={{ fontSize: ".8rem", marginTop: 4 }}>JPG, PNG, PDF, etc.</div>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*,application/pdf,.doc,.docx" style={{ display: "none" }} onChange={pickFile} />
          {(filePreview || fileName) && (
            <button type="button" className="lnk" style={{ fontSize: ".82rem", marginBottom: 10 }}
              onClick={() => { setFilePreview(null); setFileDataUrl(null); setFileName(null); }}>
              Remove file
            </button>
          )}

          <label htmlFor="proofNote" style={{ display: "block", fontWeight: 700, fontSize: ".9rem", margin: "12px 0 6px" }}>
            Or add a note / link <span style={{ fontWeight: 400, color: "#566860" }}>(optional if you uploaded a file)</span>
          </label>
          <textarea
            id="proofNote"
            value={proof}
            onChange={(e) => setProof(e.target.value)}
            placeholder="Paste your link, completion ID, or describe what you did"
            style={{ marginBottom: 4 }}
          />
          <p className="note">The poster checks every proof before your reward is released.</p>
        </>
      )}

      <div className="err" role="alert" style={{ marginTop: 8 }}>{err}</div>
      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button
          className="btn dark"
          style={{ flex: 2 }}
          disabled={busy}
          onClick={submit}
        >
          {busy ? (state === "submitting" ? "Uploading..." : "Submitting...") : task.isFree ? "Confirm claim" : "Send proof"}
        </button>
        <button className="btn out" style={{ flex: 1 }} onClick={() => setState("accepted")} disabled={busy}>Back</button>
      </div>
    </div>
  );
}
