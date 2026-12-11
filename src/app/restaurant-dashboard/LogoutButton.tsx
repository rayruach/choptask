"use client";
export default function LogoutButton() {
  return (
    <button
      className="btn sm out"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        window.location.href = "/";
      }}
    >
      Log out
    </button>
  );
}
