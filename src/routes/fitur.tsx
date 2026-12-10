import { createFileRoute } from "@tanstack/react-router";
import { PublicCTA, PublicIntro, PublicShell } from "@/components/exit/PublicShell";
import { FEATURES, publicHead } from "@/components/exit/public-content";

export const Route = createFileRoute("/fitur")({
  head: () =>
    publicHead(
      "Fitur Utama",
      "Fitur utama EXIT: Marketplace, Portfolio, negosiasi, rekomendasi AI, dan riwayat.",
    ),
  component: Fitur,
});

function Fitur() {
  return (
    <PublicShell>
      <PublicIntro
        eyebrow="Fitur Utama"
        title="Semua yang Anda butuhkan untuk take-over posisi investasi."
        description="Satu platform untuk menemukan, menilai, menegosiasikan, dan memantau posisi P2P Lending dan SCF."
      />
      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-14 sm:grid-cols-2 lg:grid-cols-3 lg:px-8">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-lg border bg-card p-6 shadow-sm">
            <span className="flex size-11 items-center justify-center rounded-md bg-beige">
              <f.icon className="size-6 text-gold-dark" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-navy">{f.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
          </div>
        ))}
      </section>
      <PublicCTA />
    </PublicShell>
  );
}
