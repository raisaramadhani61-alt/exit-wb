import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { PublicCTA, PublicShell } from "@/components/exit/PublicShell";
import { BENEFITS, BUYER_STEPS, FAQS, FEATURES, publicHead } from "@/components/exit/public-content";
import { Button } from "@/components/ui/button";
import tower from "@/assets/login-tower.jpg";

export const Route = createFileRoute("/")({
  head: () => publicHead("Early Investment Take-Over", "Your Investment, Your Exit. Platform take-over posisi P2P Lending dan SCF."),
  component: Home,
});

const HIGHLIGHTS = [
  { value: "2", label: "Instrumen: P2P Lending & SCF" },
  { value: "6", label: "Tahap transaksi terstruktur" },
  { value: "Escrow", label: "Pembayaran melalui rekening penampung" },
  { value: "AI", label: "Rekomendasi sesuai tujuan Anda" },
];

function Home() {
  return <PublicShell>
    <section className="bg-navy text-on-navy">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <div>
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gold-light">Informasi Dasar</p>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-on-navy sm:text-5xl">Your Investment, <span className="text-gold-light">Your Exit.</span></h1>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-on-navy-muted">EXIT mempertemukan investor yang ingin keluar lebih awal dari posisi P2P Lending dan Securities Crowdfunding (SCF) dengan investor yang mencari peluang take-over.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" variant="gold" asChild><Link to="/login">Mulai Sekarang <ArrowRight /></Link></Button>
            <Button size="lg" variant="navyOutline" asChild><Link to="/cara-kerja">Lihat Cara Kerja</Link></Button>
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs text-on-navy-muted"><ShieldCheck className="size-4 shrink-0 text-gold-light" />Prototipe dengan data dan transaksi simulasi.</p>
        </div>
        <div className="relative hidden lg:block">
          <img src={tower} alt="Gedung perkantoran modern" width={640} height={720} className="aspect-[4/5] w-full rounded-xl object-cover shadow-raised" />
          <div className="absolute -bottom-6 -left-6 rounded-lg bg-ivory p-5 text-navy shadow-raised">
            <p className="text-xs font-semibold text-muted-foreground">Status transaksi</p>
            <p className="mt-1 flex items-center gap-2 font-bold"><CheckCircle2 className="size-5 text-gold-dark" />Transfer posisi selesai</p>
          </div>
        </div>
      </div>
    </section>

    <section className="border-b bg-beige/40">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-10 lg:grid-cols-4 lg:px-8">
        {HIGHLIGHTS.map((h) => <div key={h.label}><p className="text-2xl font-extrabold text-navy">{h.value}</p><p className="mt-1 text-sm text-muted-foreground">{h.label}</p></div>)}
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <h2 className="text-2xl font-bold text-navy">Mengapa EXIT?</h2>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {BENEFITS.map((b) => <div key={b.title} className="rounded-lg border bg-card p-6 shadow-sm"><b.icon className="size-8 text-gold-dark" /><h3 className="mt-4 font-bold text-navy">{b.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b.text}</p></div>)}
      </div>
    </section>

    <section className="border-y bg-beige/30">
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Cara Kerja</p><h2 className="mt-2 text-2xl font-bold text-navy">Lima langkah menuju take-over</h2></div><Link to="/cara-kerja" className="shrink-0 text-sm font-semibold text-gold-dark hover:underline">Selengkapnya</Link></div>
        <ol className="mt-8 grid gap-5 md:grid-cols-5">
          {BUYER_STEPS.map((s, i) => <li key={s.title} className="rounded-lg border bg-card p-5 shadow-sm"><span className="flex size-9 items-center justify-center rounded-full bg-gold text-sm font-bold text-ivory">{i + 1}</span><h3 className="mt-4 font-semibold text-navy">{s.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.text}</p></li>)}
        </ol>
      </div>
    </section>

    <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4"><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-widest text-gold-dark">Fitur Utama</p><h2 className="mt-2 text-2xl font-bold text-navy">Satu platform, seluruh proses</h2></div><Link to="/fitur" className="shrink-0 text-sm font-semibold text-gold-dark hover:underline">Lihat semua fitur</Link></div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => <div key={f.title} className="rounded-lg border bg-card p-6 shadow-sm"><span className="flex size-11 items-center justify-center rounded-md bg-beige"><f.icon className="size-6 text-gold-dark" /></span><h3 className="mt-4 font-bold text-navy">{f.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p></div>)}
      </div>
    </section>

    <section className="bg-navy text-on-navy">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-16 lg:grid-cols-[1fr_1.5fr] lg:px-8">
        <div><p className="text-xs font-bold uppercase tracking-widest text-gold-light">FAQ</p><h2 className="mt-2 text-2xl font-bold text-on-navy">Pertanyaan yang sering diajukan</h2><Button variant="gold" asChild className="mt-6"><Link to="/faq">Lihat semua FAQ <ArrowRight /></Link></Button></div>
        <div className="space-y-4">{FAQS.slice(0, 3).map((f) => <div key={f.question} className="rounded-lg border border-on-navy/15 p-5"><h3 className="font-semibold text-gold-light">{f.question}</h3><p className="mt-2 text-sm leading-relaxed text-on-navy-muted">{f.answer}</p></div>)}</div>
      </div>
    </section>

    <PublicCTA />
  </PublicShell>;
}
