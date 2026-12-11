"use client";
import { useState, useRef } from "react";

type MenuItem = {
  id: number; name: string; price: number;
  description: string | null; imageUrl: string | null; available: string;
};

const naira = (n: number) => "\u20A6" + n.toLocaleString("en-NG");

export default function MenuBuilder({
  restaurantId,
  initialItems,
}: {
  restaurantId: number;
  initialItems: MenuItem[];
}) {
  const [items, setItems] = useState<MenuItem[]>(initialItems);
  const [adding, setAdding] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", price: "", description: "" });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function set(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  }

  function pickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      setImagePreview(result);
      setImageDataUrl(result);
    };
    reader.readAsDataURL(file);
  }

  function openAdd() {
    setForm({ name: "", price: "", description: "" });
    setImagePreview(null);
    setImageDataUrl(null);
    setEditId(null);
    setErr("");
    setAdding(true);
  }

  function openEdit(item: MenuItem) {
    setForm({ name: item.name, price: String(item.price), description: item.description || "" });
    setImagePreview(item.imageUrl);
    setImageDataUrl(null);
    setEditId(item.id);
    setErr("");
    setAdding(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (!form.name.trim() || !form.price) { setErr("Name and price are required."); return; }
    if (Number(form.price) < 100) { setErr("Price must be at least \u20A6100."); return; }
    setBusy(true);
    try {
      const payload = editId
        ? { id: editId, name: form.name, price: Number(form.price), description: form.description, ...(imageDataUrl && { imageDataUrl }) }
        : { name: form.name, price: Number(form.price), description: form.description, ...(imageDataUrl && { imageDataUrl }) };

      const r = await fetch("/api/restaurant/menu", {
        method: editId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await r.json();
      setBusy(false);
      if (!r.ok) { setErr(d.error || "Something went wrong."); return; }

      if (editId) {
        setItems((prev) => prev.map((i) =>
          i.id === editId
            ? { ...i, name: form.name, price: Number(form.price), description: form.description || null, imageUrl: imagePreview }
            : i
        ));
      } else {
        setItems((prev) => [...prev, d.item]);
      }
      setAdding(false);
      setEditId(null);
    } catch {
      setBusy(false);
      setErr("Something went wrong.");
    }
  }

  async function toggle(item: MenuItem) {
    const newVal = item.available === "yes" ? "no" : "yes";
    await fetch("/api/restaurant/menu", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, available: newVal === "yes" }),
    });
    setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, available: newVal } : i));
  }

  async function remove(id: number) {
    if (!confirm("Remove this item from your menu?")) return;
    await fetch("/api/restaurant/menu", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h3 style={{ margin: 0 }}>Menu ({items.length} item{items.length === 1 ? "" : "s"})</h3>
        {!adding && (
          <button className="btn sm dark" onClick={openAdd}>+ Add item</button>
        )}
      </div>

      {/* Add / edit form */}
      {adding && (
        <div style={{
          background: "var(--surface)", borderRadius: 20, padding: 20,
          boxShadow: "0 2px 0 var(--line)", marginBottom: 24,
        }}>
          <h4 style={{ margin: "0 0 16px" }}>{editId ? "Edit item" : "New menu item"}</h4>
          <form className="fc" onSubmit={save} noValidate>
            {/* Image picker */}
            <div
              onClick={() => fileRef.current?.click()}
              style={{
                width: "100%", height: 180, borderRadius: 14, border: "2px dashed #cdd6c3",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer", overflow: "hidden", marginBottom: 4,
                background: imagePreview ? "none" : "var(--bg)",
                touchAction: "manipulation",
              }}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div style={{ textAlign: "center", color: "var(--muted)" }}>
                  <div style={{ fontSize: "2rem", marginBottom: 6 }}>+</div>
                  <div style={{ fontSize: ".9rem" }}>Tap to add a photo</div>
                </div>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={pickImage} />
            {imagePreview && (
              <button type="button" className="lnk" style={{ fontSize: ".82rem", marginBottom: 10 }}
                onClick={() => { setImagePreview(null); setImageDataUrl(null); }}>
                Remove photo
              </button>
            )}

            <label htmlFor="miName">Item name</label>
            <input id="miName" placeholder="e.g. Jollof rice and chicken" value={form.name} onChange={set("name")} />

            <label htmlFor="miPrice">Price ({"\u20A6"})</label>
            <input id="miPrice" type="number" inputMode="numeric" min="100" placeholder="e.g. 1500" value={form.price} onChange={set("price")} />

            <label htmlFor="miDesc">Description <span style={{ fontWeight: 400, color: "#566860" }}>(optional)</span></label>
            <textarea id="miDesc" placeholder="e.g. Served with coleslaw and chilled drink" value={form.description} onChange={set("description")} />

            <div className="err" role="alert">{err}</div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn dark" type="submit" disabled={busy} style={{ flex: 1 }}>
                {busy ? "Saving..." : editId ? "Save changes" : "Add to menu"}
              </button>
              <button type="button" className="btn out" onClick={() => { setAdding(false); setEditId(null); }}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Menu grid */}
      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 0", color: "var(--muted)" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>+</div>
          <p>Your menu is empty. Add your first item above.</p>
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,280px),1fr))" }}>
          {items.map((item) => (
            <div key={item.id} style={{
              background: "var(--surface)", borderRadius: 18, overflow: "hidden",
              boxShadow: "0 2px 0 var(--line)", opacity: item.available === "no" ? 0.6 : 1,
            }}>
              {item.imageUrl ? (
                <img src={item.imageUrl} alt={item.name}
                  style={{ width: "100%", height: 160, objectFit: "cover", display: "block" }} />
              ) : (
                <div style={{ width: "100%", height: 160, background: "var(--bg)", display: "grid", placeItems: "center", color: "var(--muted)", fontSize: ".85rem" }}>
                  No photo
                </div>
              )}
              <div style={{ padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                  <strong>{item.name}</strong>
                  <span style={{ fontWeight: 800, fontFamily: "var(--display)", color: "var(--forest)" }}>
                    {naira(item.price)}
                  </span>
                </div>
                {item.description && (
                  <p style={{ margin: "0 0 10px", fontSize: ".85rem", color: "var(--muted)", lineHeight: 1.4 }}>
                    {item.description}
                  </p>
                )}
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn sm out" onClick={() => openEdit(item)}>Edit</button>
                  <button
                    className="btn sm out"
                    onClick={() => toggle(item)}
                    style={{ color: item.available === "yes" ? "var(--muted)" : "var(--forest)" }}
                  >
                    {item.available === "yes" ? "Mark unavailable" : "Mark available"}
                  </button>
                  <button className="btn sm" onClick={() => remove(item.id)}
                    style={{ background: "transparent", color: "#B3261E", boxShadow: "inset 0 0 0 2px #B3261E" }}>
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
