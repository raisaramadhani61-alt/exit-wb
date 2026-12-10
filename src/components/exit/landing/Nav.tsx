import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/exit/Logo";

const LINKS = [
  ["#informasi-dasar", "Beranda"],
  ["#cara-kerja", "Cara Kerja"],
  ["#fitur", "Fitur"],
  ["#faq", "FAQ"],
  ["#about-us", "About Us"],
  ["#kebijakan-privasi", "Kebijakan Privasi"],
] as const;

export function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <nav id="nv">
      <div className="wrap nb">
        <a href="#informasi-dasar" className="logo">
          <Logo tone="light" withTagline={false} />
        </a>
        <div className={`links${open ? " open" : ""}`} id="lk">
          {LINKS.map(([h, l]) => (
            <a key={h} href={h} onClick={() => setOpen(false)}>
              {l}
            </a>
          ))}
        </div>
        <div className="cta">
          <Link className="btn o sm" to="/login">
            Masuk
          </Link>
          <Link className="btn g sm" to="/login">
            Daftar
          </Link>
          <button className="mb" aria-label="Buka menu" onClick={() => setOpen((o) => !o)}>
            ☰
          </button>
        </div>
      </div>
    </nav>
  );
}
