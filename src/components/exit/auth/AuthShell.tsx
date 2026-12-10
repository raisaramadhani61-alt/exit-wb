import type { ReactNode, MouseEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/exit/Logo";
import { Button } from "@/components/ui/button";
import "./auth.css";

export function AuthShell({ children }: { children: ReactNode }) {
  function tilt(e: MouseEvent<HTMLDivElement>) {
    if (window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty(
      "--tilt-x",
      `${(0.5 - (e.clientY - rect.top) / rect.height) * 10}deg`,
    );
    e.currentTarget.style.setProperty(
      "--tilt-y",
      `${((e.clientX - rect.left) / rect.width - 0.5) * 10}deg`,
    );
  }
  return (
    <main className="exit-auth">
      <aside className="auth-brand">
        <Link to="/" className="w-fit">
          <Logo tone="light" withTagline={false} className="auth-brand-logo w-40" />
        </Link>
        <div className="auth-grid" aria-hidden="true" />
        <div className="auth-coins" aria-hidden="true">
          <i className="auth-coin" />
          <i className="auth-coin" />
          <i className="auth-coin" />
        </div>
        <div className="auth-tagline">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-gold-light">
            Early Investment Take Over
          </p>
          <h2>
            Your Investment,
            <br />
            <span className="text-gold-light">Your Exit.</span>
          </h2>
          <p className="mt-5 max-w-sm text-sm leading-7 text-on-navy-muted">
            Pilihan baru untuk investasi Anda. Temukan peluang dan alihkan posisi dalam satu
            platform.
          </p>
          <div className="mt-7 flex items-center gap-2 border-t border-on-navy/15 pt-5 text-xs text-on-navy-muted">
            <ShieldCheck className="size-4 text-gold-light" /> P2P Lending & Securities Crowdfunding
          </div>
        </div>
        <p className="auth-brand-foot">© EXIT · Your Investment, Your Exit.</p>
      </aside>
      <section className="auth-main">
        <div className="mb-6 w-full max-w-[500px]">
          <Button asChild variant="link" size="sm">
            <Link to="/">
              <ArrowLeft /> Kembali ke beranda
            </Link>
          </Button>
        </div>
        <div
          className="auth-card"
          onMouseMove={tilt}
          onMouseLeave={(e) => {
            e.currentTarget.style.setProperty("--tilt-x", "0deg");
            e.currentTarget.style.setProperty("--tilt-y", "0deg");
          }}
        >
          <div className="auth-card-bg" aria-hidden="true" />
          <div className="auth-content">{children}</div>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Prototipe EXIT · Data disimpan di perangkat ini.
        </p>
      </section>
    </main>
  );
}
