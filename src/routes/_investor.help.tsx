import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/exit/AppHeader";
import { PageIntro, Panel } from "@/components/exit/ui";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/_investor/help")({
  head: () => ({
    meta: [
      { title: "Help & Support — EXIT" },
      { name: "description", content: "Pertanyaan umum dan bantuan penggunaan platform EXIT." },
      { property: "og:title", content: "Help & Support — EXIT" },
      {
        property: "og:description",
        content: "Pertanyaan umum dan bantuan penggunaan platform EXIT.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Help,
});

const FAQ = [
  [
    "Apa itu EXIT dan bagaimana cara kerjanya?",
    "EXIT mempertemukan investor yang ingin mengalihkan posisi investasi dengan investor yang ingin mengambil alih posisi tersebut, melalui escrow dan verifikasi mitra.",
  ],
  [
    "Bagaimana cara melakukan take-over posisi?",
    "Buka penawaran di Marketplace, tinjau analisis risiko, lalu ajukan take-over atau negosiasi harga.",
  ],
  [
    "Apakah rekomendasi AI menjamin imbal hasil?",
    "Tidak. Rekomendasi AI bersifat informatif dan bukan jaminan imbal hasil maupun perlindungan dari kerugian.",
  ],
];

function Help() {
  return (
    <>
      <AppHeader title="Help & Support" />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <PageIntro
          title="Help & Support"
          description="Temukan jawaban, panduan, dan bantuan terkait penggunaan EXIT."
        />
        <Panel title="Pertanyaan yang Sering Ditanyakan (FAQ)">
          <Accordion type="single" collapsible>
            {FAQ.map(([q, a]) => (
              <AccordionItem key={q} value={q!}>
                <AccordionTrigger className="text-left font-semibold text-navy">
                  {q}
                </AccordionTrigger>
                <AccordionContent className="text-foreground/80">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Panel>
      </main>
    </>
  );
}
