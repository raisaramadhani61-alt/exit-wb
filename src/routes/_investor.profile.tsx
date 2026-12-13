
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppHeader } from "@/components/exit/AppHeader";
import { PageIntro, Panel } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { useExit } from "@/lib/exit/store";
import type { RiskProfile } from "@/lib/exit/types";
import { signOutFromApp } from "@/lib/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/_investor/profile")({
  head: () => ({
    meta: [
      { title: "Profile & Settings — EXIT" },
      {
        name: "description",
        content: "Kelola informasi pribadi dan profil risiko investor EXIT.",
      },
    ],
  }),
  component: Profile,
});

const RISK_ASSESSMENT_STORAGE_KEY = "exit-risk-assessment";

function Profile() {
  const s = useExit();
  const navigate = useNavigate();
  const [riskScore, setRiskScore] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(RISK_ASSESSMENT_STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved) as {
          result?: {
            score: number;
            profile: RiskProfile;
          } | null;
        };

        if (
          parsed.result &&
          Number.isInteger(parsed.result.score) &&
          parsed.result.score >= 7 &&
          parsed.result.score <= 28
        ) {
          setRiskScore(parsed.result.score);
        }
      }
    } catch (error) {
      console.error("Gagal membaca hasil asesmen:", error);
    }
  }, []);

  const handleRepeatAssessment = () => {
    localStorage.removeItem(RISK_ASSESSMENT_STORAGE_KEY);
    void navigate({ to: "/risk-assessment" });
  };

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
              Profil risiko ditentukan berdasarkan hasil kuesioner Risk
              Assessment dan digunakan sebagai salah satu parameter
              rekomendasi di Marketplace.
            </p>

            <div className="mt-5 rounded-xl border border-[#E8E3D8] bg-[#F7F6F2] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Kategori Profil Risiko
              </p>

              <p className="mt-2 text-2xl font-bold text-[#142B49]">
                {s.user.riskProfile || "Belum Diisi"}
              </p>

              <div className="mt-4 border-t border-[#E8E3D8] pt-4">
                <p className="text-xs text-gray-500">Skor Risk Assessment</p>
                <p className="mt-1 text-xl font-bold text-[#142B49]">
                  {riskScore !== null ? `${riskScore} / 28` : "Belum tersedia"}
                </p>
              </div>
            </div>

            <Button
              className="mt-5 w-full"
              onClick={handleRepeatAssessment}
            >
              Ulangi Kuesioner
            </Button>
          </Panel>
        </div>

        <Button
          variant="dangerOutline"
          onClick={() => {
            void signOutFromApp()
              .then(() => navigate({ to: "/login" }))
              .catch((cause: unknown) =>
                toast.error(
                  cause instanceof Error ? cause.message : "Gagal keluar.",
                ),
              );
          }}
        >
          Keluar
        </Button>
      </main>
    </>
  );
}
