import Link from "next/link";
import AdminLogout from "./AdminLogout";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div style={{
        background: "#14231C", color: "#F4F7EE", padding: "0 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 52, position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontWeight: 600, fontSize: ".92rem" }}>
          <Link href="/admin" style={{ color: "#FFC93C", fontWeight: 800, fontSize: "1.1rem", textDecoration: "none" }}>
            🍛 Admin
          </Link>
          <Link href="/admin" style={{ color: "inherit", textDecoration: "none" }}>Dashboard</Link>
          <Link href="/admin/tasks" style={{ color: "inherit", textDecoration: "none" }}>Tasks</Link>
          <Link href="/admin/submissions" style={{ color: "inherit", textDecoration: "none" }}>Submissions</Link>
          <Link href="/admin/restaurants" style={{ color: "inherit", textDecoration: "none" }}>Restaurants</Link>
          <Link href="/admin/users" style={{ color: "inherit", textDecoration: "none" }}>Users</Link>
        </div>
        <AdminLogout />
      </div>
      <div style={{ padding: "32px 20px 80px", maxWidth: 1100, margin: "0 auto" }}>
        {children}
      </div>
    </>
  );
}
