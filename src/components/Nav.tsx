"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import RoleModal from "./RoleModal";

type Me = { id: number; type: "user" | "business"; name: string } | null;

export default function Nav() {
  const [me, setMe] = useState<Me>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/me").then((r) => r.json()).then((d) => setMe(d.user)).catch(() => {});
  }, []);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    // Hard reload clears all component state including SponsorFormInline's "Posting as" note
    window.location.href = "/";
  }

  return (
    <>
      <nav>
        <div className="wrap">
          <Link className="logo" href="/">ChopTask</Link>
          <div className="navr">
            <a className="nl" href="/#tasks">Do a task</a>
            <a className="nl" href="/post">Post a task</a>
            <a className="nl" href="/eat">Where to eat</a>
            <a className="nl" href="/free-meals">Free Meals</a>
            <span className="navb">
              {me ? (
                <>
                  <Link className="btn sm ghost" href="/dashboard">My account</Link>
                  <button className="btn sm" onClick={logout}>Log out</button>
                </>
              ) : (
                <>
                  <Link className="btn sm ghost" href="/login">Log in</Link>
                  <button className="btn sm" onClick={() => setRoleOpen(true)}>Sign up</button>
                </>
              )}
            </span>
            <button
              className="burger"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mnav"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="mnav" id="mnav">
            <a href="/#tasks" onClick={() => setMenuOpen(false)}>Do a task</a>
            <a href="/post" onClick={() => setMenuOpen(false)}>Post a task</a>
            <a href="/eat" onClick={() => setMenuOpen(false)}>Where to eat</a>
            <a href="/free-meals" onClick={() => setMenuOpen(false)}>Free Meals</a>
            <a href="/#about" onClick={() => setMenuOpen(false)}>About us</a>
            <div id="mAcct" style={{ marginTop: 18 }}>
              {me ? (
                <>
                  <Link className="btn" style={{ width: "100%" }} href="/dashboard" onClick={() => setMenuOpen(false)}>My account</Link>
                  <button className="btn ghost" style={{ width: "100%", marginTop: 10 }} onClick={logout}>Log out</button>
                </>
              ) : (
                <>
                  <button className="btn" style={{ width: "100%" }} onClick={() => { setMenuOpen(false); setRoleOpen(true); }}>Sign up</button>
                  <Link className="btn ghost" style={{ width: "100%", marginTop: 10 }} href="/login" onClick={() => setMenuOpen(false)}>Log in</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
      {roleOpen && <RoleModal onClose={() => setRoleOpen(false)} />}
    </>
  );
}
