import { createFileRoute } from "@tanstack/react-router";
import { PartnersPage } from "@/components/exit/PartnersPage";

export const Route = createFileRoute("/_investor/partners")({
  head: () => ({
    meta: [
      { title: "Our Partners — Jaringan Mitra EXIT" },
      {
        name: "description",
        content:
          "Daftar mitra platform investasi P2P Lending dan SCF yang terintegrasi dengan EXIT.",
      },
      { property: "og:title", content: "Our Partners — Jaringan Mitra EXIT" },
      {
        property: "og:description",
        content: "Jelajahi mitra investasi EXIT dan temukan informasi instrumen setiap platform.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnersPage,
});
