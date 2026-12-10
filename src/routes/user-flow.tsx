import { createFileRoute } from "@tanstack/react-router";
import { Logo } from "@/components/exit/Logo";
import { UserFlowSection } from "@/components/exit/UserFlowSection";

export const Route = createFileRoute("/user-flow")({
  head: () => ({
    meta: [
      { title: "Alur Flow EXIT — Dokumentasi Pengguna" },
      {
        name: "description",
        content:
          "Delapan alur pengguna EXIT: autentikasi, dashboard, marketplace, take over, matching, request, dan riwayat aktivitas.",
      },
      { property: "og:title", content: "Alur Flow EXIT — Dokumentasi Pengguna" },
      {
        property: "og:description",
        content: "Dokumentasi visual delapan alur pengguna Early Investment Take Over.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: UserFlowPage,
});

function UserFlowPage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="bg-sidebar-gradient px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Logo className="w-40" />
        </div>
      </header>
      <UserFlowSection />
    </main>
  );
}
