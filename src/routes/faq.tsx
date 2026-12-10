import { createFileRoute } from "@tanstack/react-router";
import { PublicCTA, PublicIntro, PublicShell } from "@/components/exit/PublicShell";
import { FAQS, publicHead } from "@/components/exit/public-content";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/faq")({
  head: () =>
    publicHead("FAQ", "Pertanyaan umum tentang EXIT, take-over, pembayaran escrow, dan risiko."),
  component: Faq,
});

function Faq() {
  const cats = [...new Set(FAQS.map((f) => f.category))];
  return (
    <PublicShell>
      <PublicIntro
        eyebrow="FAQ"
        title="Pertanyaan yang sering diajukan."
        description="Jawaban singkat seputar EXIT, proses take-over, pembayaran, risiko, dan data."
      />
      <section className="mx-auto max-w-4xl space-y-10 px-5 py-14 lg:px-8">
        {cats.map((c) => (
          <div key={c}>
            <h2 className="text-lg font-bold text-navy">{c}</h2>
            <Accordion type="single" collapsible className="mt-3 rounded-lg border bg-card px-5">
              {FAQS.filter((f) => f.category === c).map((f) => (
                <AccordionItem key={f.question} value={f.question}>
                  <AccordionTrigger className="text-left font-semibold">
                    {f.question}
                  </AccordionTrigger>
                  <AccordionContent className="leading-relaxed text-muted-foreground">
                    {f.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ))}
      </section>
      <PublicCTA />
    </PublicShell>
  );
}
