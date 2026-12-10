import { createFileRoute } from "@tanstack/react-router";
import { publicHead } from "@/components/exit/public-content";
import { Landing } from "@/components/exit/landing/Landing";

export const Route = createFileRoute("/")({
  head: () => ({
    ...publicHead(
      "Early Investment Take-Over",
      "Your Investment, Your Exit. Platform take-over posisi P2P Lending dan SCF.",
    ),
  }),
  component: Landing,
});
