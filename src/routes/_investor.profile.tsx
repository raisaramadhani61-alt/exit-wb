import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppHeader } from "@/components/exit/AppHeader";
import { PageIntro, Panel } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { setRiskProfile, useExit } from "@/lib/exit/store";
import type { RiskProfile } from "@/lib/exit/types";
import { cn } from "@/lib/utils";
import { signOutFromApp } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/_investor/profile")({
  head: () => ({
    meta: [
      { title: "Profile & Settings — EXIT" },
      { name: "description", content: "Kelola informasi pribadi dan profil risiko investor EXIT." },
      { property: "og:title", content: "Profile & Settings — EXIT" },
      {
        property: "og:description",
        content: "Kelola informasi pribadi dan profil risiko investor EXIT.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Profile,
});

const PROFILES: RiskProfile[] = ["Konservatif", "Moderat", "Agresif"];

function Profile() {
  const s = useExit();
  const navigate = useNavigate();
  return (
    <>
      <AppHeader title="Profile & Settings" />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <PageIntro
          title="Profile & Settings"
          description="Kelola informasi pribadi dan preferensi akun Anda di EXIT."
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="Profil Saya">
            <dl className="grid gap-4 sm:grid-cols-2">
              {[
                ["Nama Lengkap", s.user.name],
                ["Email", s.user.email],
                ["Nomor Telepon", s.user.phone],
                ["Kota", s.user.city],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="font-semibold text-navy">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel title="Profil Risiko Investor">
            <p className="text-sm text-foreground/75">
              Digunakan untuk skor kecocokan dan rekomendasi AI di Marketplace.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {PROFILES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setRiskProfile(p)}
                  className={cn(
                    "rounded-lg border px-4 py-2 text-sm font-semibold",
                    s.user.riskProfile === p
                      ? "border-gold bg-beige text-gold-dark"
                      : "bg-card text-foreground/75",
                  )}
                >
                  {p}
                </button>
              ))}
            </div>
          </Panel>
        </div>
        <Button
          variant="dangerOutline"
          onClick={() => {
            void signOutFromApp()
              .then(() => navigate({ to: "/login" }))
              .catch((cause: unknown) =>
                toast.error(cause instanceof Error ? cause.message : "Gagal keluar."),
              );
          }}
        >
          Keluar
        </Button>
      </main>
    </>
  );
}
