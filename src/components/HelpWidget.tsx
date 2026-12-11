"use client";
import { useState } from "react";

export default function HelpWidget({ phoneIntl, email, phone }: { phoneIntl: string; email: string; phone: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="help">
      {open && (
        <div className="hp" role="dialog" aria-label="Help and contact">
          <b>Need help?</b>
          <p>Reach our team in whichever way suits you.</p>
          <a className="ho" href={`https://wa.me/${phoneIntl}?text=${encodeURIComponent("Hello ChopTask, I need help.")}`} target="_blank" rel="noopener">
            <span>💬</span><div><b>Chat on WhatsApp</b><small>{phone}</small></div>
          </a>
          <a className="ho" href={`tel:+${phoneIntl}`}>
            <span>📞</span><div><b>Call us</b><small>{phone}</small></div>
          </a>
          <a className="ho" href={`mailto:${email}`}>
            <span>✉️</span><div><b>Email us</b><small>{email}</small></div>
          </a>
        </div>
      )}
      <button className="hb" aria-expanded={open} onClick={() => setOpen(!open)}>💬 Help</button>
    </div>
  );
}
