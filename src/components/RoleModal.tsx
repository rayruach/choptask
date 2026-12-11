"use client";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RoleModal({ onClose }: { onClose: () => void }) {
  const router = useRouter();

  return (
    <div
      className="modal open"
      role="dialog"
      aria-modal="true"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="box">
        <button className="x" aria-label="Close" onClick={onClose}>&#215;</button>
        <h3>Create your account</h3>
        <p>One account does everything. Do tasks, post tasks, fund free meals.</p>
        <div className="roles" style={{ marginTop: 16 }}>
          <button className="role" onClick={() => { onClose(); router.push("/signup"); }}>
            <span className="e">🍛</span>
            <div>
              <b>Sign up</b>
              <span>Do tasks, post tasks, fund free meals. All from one account.</span>
            </div>
          </button>
          <button className="role" onClick={() => { onClose(); router.push("/eat/apply"); }}>
            <span className="e">🏪</span>
            <div>
              <b>I own a restaurant</b>
              <span>Partner with us. Serve meal tickets and get new customers.</span>
            </div>
          </button>
        </div>
        <p className="sw">Already have an account? <Link className="lnk" href="/login" onClick={onClose}>Log in</Link></p>
      </div>
    </div>
  );
}
