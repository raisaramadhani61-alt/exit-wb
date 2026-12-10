import { createFileRoute } from "@tanstack/react-router";
import { PublicCTA, PublicIntro, PublicShell } from "@/components/exit/PublicShell";
import { publicHead } from "@/components/exit/public-content";

export const Route = createFileRoute("/about")({
  head: () => publicHead("About Us", "Tim di balik EXIT: Raisa, Nazwa, Wiji, Rafi, dan Fikri."),
  component: About,
});

const TEAM = ["Raisa", "Nazwa", "Wiji", "Rafi", "Fikri"];

function About() {
  return (
    <PublicShell>
      <PublicIntro
        eyebrow="About Us"
        title="Membangun likuiditas lebih awal untuk investor Indonesia."
        description="EXIT (Early Investment Take-Over) lahir dari kebutuhan investor P2P Lending dan SCF untuk keluar dari posisi sebelum jatuh tempo secara terstruktur dan transparan."
      />
      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <h2 className="text-2xl font-bold text-navy">Tim Kami</h2>
        <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
          {TEAM.map((n) => (
            <div key={n} className="rounded-lg border bg-card p-6 text-center shadow-sm">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-navy text-xl font-bold text-gold-light">
                {n[0]}
              </span>
              <h3 className="mt-4 font-bold text-navy">{n}</h3>
              <p className="mt-1 text-xs text-muted-foreground">Tim EXIT</p>
            </div>
          ))}
        </div>
      </section>
      <PublicCTA />
    </PublicShell>
  );
}
