import { createFileRoute } from "@tanstack/react-router";
import { PublicCTA, PublicIntro, PublicShell } from "@/components/exit/PublicShell";
import { BUYER_STEPS, SELLER_STEPS, publicHead } from "@/components/exit/public-content";

export const Route = createFileRoute("/cara-kerja")({
  head: () =>
    publicHead("Cara Kerja", "Alur take-over EXIT untuk pembeli dan penjual posisi investasi."),
  component: CaraKerja,
});

function Steps({
  title,
  steps,
}: {
  title: string;
  steps: readonly { title: string; text: string }[];
}) {
  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-bold text-navy">{title}</h2>
      <ol className="mt-6 space-y-5">
        {steps.map((s, i) => (
          <li key={s.title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-4">
            <span className="flex size-9 items-center justify-center rounded-full bg-gold text-sm font-bold text-ivory">
              {i + 1}
            </span>
            <div className="min-w-0">
              <h3 className="font-semibold text-navy">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function CaraKerja() {
  return (
    <PublicShell>
      <PublicIntro
        eyebrow="Cara Kerja"
        title="Proses take-over yang terstruktur dari awal hingga settlement."
        description="Ikuti langkah berikut sebagai pembeli maupun penjual posisi investasi."
      />
      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-14 lg:grid-cols-2 lg:px-8">
        <Steps title="Sebagai Pembeli" steps={BUYER_STEPS} />
        <Steps title="Sebagai Penjual" steps={SELLER_STEPS} />
      </section>
      <PublicCTA />
    </PublicShell>
  );
}
