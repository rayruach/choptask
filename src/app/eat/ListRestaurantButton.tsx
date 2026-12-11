"use client";
import { useState } from "react";
import RoleModal from "@/components/RoleModal";

export default function ListRestaurantButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn out sm" onClick={() => setOpen(true)}>
        List your restaurant
      </button>
      {open && <RoleModal onClose={() => setOpen(false)} />}
    </>
  );
}
