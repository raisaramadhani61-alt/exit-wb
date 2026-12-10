import { Link } from "@tanstack/react-router";
import { ArrowRight, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "./Logo";
import { PUBLIC_NAV } from "./public-content";
import { Button } from "@/components/ui/button";

export function PublicShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <header className="relative z-30 border-b bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <Link to="/" aria-label="Beranda EXIT">
            <Logo tone="dark" withTagline={false} className="w-28" />
          </Link>
          <nav aria-label="Navigasi utama" className="hidden items-center gap-4 xl:flex">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: true }}
                activeProps={{ className: "text-gold-dark" }}
                className="text-xs font-semibold text-foreground/80 transition-colors hover:text-gold-dark"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="goldOutline" asChild className="hidden sm:inline-flex">
              <Link to="/login">Masuk</Link>
            </Button>
            <Button variant="gold" asChild>
              <Link to="/login">
                Mulai <ArrowRight />
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="xl:hidden"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              aria-expanded={open}
              aria-controls="public-menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        {open && (
          <nav
            id="public-menu"
            aria-label="Menu seluler"
            className="absolute inset-x-0 top-full border-b bg-background px-5 py-4 shadow-raised xl:hidden"
          >
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                activeOptions={{ exact: true }}
                activeProps={{ className: "text-gold-dark bg-beige" }}
                className="block rounded-md px-3 py-3 text-sm font-semibold hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
            <Button variant="goldOutline" asChild className="mt-3 w-full sm:hidden">
              <Link to="/login">Masuk</Link>
            </Button>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <footer className="bg-navy text-on-navy">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[1fr_1fr] lg:px-8">
          <div>
            <Link to="/" aria-label="Beranda EXIT">
              <Logo tone="light" className="w-44" />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-on-navy-muted">
              Menghubungkan investor untuk peluang pengalihan posisi P2P Lending dan SCF.
            </p>
          </div>
          <nav
            aria-label="Navigasi footer"
            className="grid grid-cols-2 content-start gap-x-4 gap-y-4 text-sm"
          >
            {PUBLIC_NAV.map((item) => (
              <Link key={item.to} to={item.to} className="text-on-navy/85 hover:text-gold-light">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mx-auto max-w-7xl border-t border-on-navy/15 px-5 py-5 text-xs leading-relaxed text-on-navy-muted lg:px-8">
          <p>EXIT · Early Investment Take-Over</p>
          <p className="mt-2">
            Prototipe demonstrasi. Data, verifikasi, negosiasi, dan pembayaran disimulasikan. Tidak
            menerima dana investasi sungguhan. Investasi memiliki risiko; imbal hasil dan likuiditas
            tidak dijamin.
          </p>
        </div>
      </footer>
    </div>
  );
}

export function PublicIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="border-b bg-beige/40">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:py-16 lg:px-8">
        <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gold-dark">{eyebrow}</p>
        <h1 className="max-w-3xl text-3xl font-extrabold leading-tight text-navy sm:text-4xl">
          {title}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
    </section>
  );
}

export function PublicCTA() {
  return (
    <section className="border-t bg-beige/50">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-12 sm:flex-row sm:items-center lg:px-8">
        <div>
          <h2 className="text-2xl font-bold text-navy">
            Temukan langkah berikutnya untuk investasi Anda.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Jelajahi pengalaman EXIT dengan data contoh.
          </p>
        </div>
        <Button size="lg" variant="gold" asChild className="shrink-0">
          <Link to="/login">
            Jelajahi EXIT <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
