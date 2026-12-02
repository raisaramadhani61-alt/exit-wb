import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PublicCTA, PublicShell } from "@/components/exit/PublicShell";
import { BENEFITS, publicHead } from "@/components/exit/public-content";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => publicHead("Early Investment Take-Over", "Your Investment, Your Exit. Platform take-over posisi P2P Lending dan SCF."),
  component: Home,
});

function Home() {
  return <PublicShell>
    <section className="bg-navy text-on-navy">
      <div className="mx-auto max-w-7xl px-5 py-20 sm:py-28 lg:px-8">
        <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gold-light">Informasi Dasar</p>
        <h1 className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-5xl">Your Investment, <span className="text-gold-light">Your Exit.</span></h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-on-navy-muted">EXIT mempertemukan investor yang ingin keluar lebih awal dari posisi P2P Lending dan Securities Crowdfunding (SCF) dengan investor yang mencari peluang take-over.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button size="lg" variant="gold" asChild><Link to="/login">Mulai Sekarang <ArrowRight /></Link></Button>
          <Button size="lg" variant="navyOutline" asChild><Link to="/cara-kerja">Lihat Cara Kerja</Link></Button>
        </div>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <h2 className="text-2xl font-bold text-navy">Mengapa EXIT?</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((b) => <div key={b.title} className="rounded-lg border bg-card p-6 shadow-sm"><b.icon className="size-8 text-gold-dark" /><h3 className="mt-4 font-bold text-navy">{b.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.text}</p></div>)}
      </div>
    </section>
    <PublicCTA />
  </PublicShell>;
}
