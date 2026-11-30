import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
  head: () => ({
    meta: [
      { title: "EXIT — Early Investment Take-Over" },
      { name: "description", content: "Your Investment, Your Exit. Platform take-over posisi P2P Lending dan SCF." },
      { property: "og:title", content: "EXIT — Early Investment Take-Over" },
      { property: "og:description", content: "Your Investment, Your Exit. Platform take-over posisi P2P Lending dan SCF." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
