import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { PartnerMark } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerSimulatedPartnerSide } from "@/lib/exit/integrations/mock-adapter";
import { partners } from "@/lib/exit/seed";

function validateReturnPath(value: unknown): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  ) {
    return "/marketplace";
  }

  const url = new URL(value, "https://exit.internal");
  return url.origin === "https://exit.internal"
    ? `${url.pathname}${url.search}${url.hash}`
    : "/marketplace";
}

export const Route = createFileRoute("/mitra-simulasi/$partnerId")({
  validateSearch: (search: Record<string, unknown>) => ({
    returnPath: validateReturnPath(search["return"]),
  }),
  head: () => ({
    meta: [{ title: "Registrasi Mitra Simulasi — EXIT" }, { name: "robots", content: "noindex" }],
  }),
  component: SimulatedPartnerRegistration,
});

function SimulatedPartnerRegistration() {
  const { partnerId } = Route.useParams();
  const { returnPath } = Route.useSearch();
  const partner = partners.find((item) => item.id === partnerId);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState<"registration" | "verification" | "complete">("registration");
  const [secondsRemaining, setSecondsRemaining] = useState(3);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (phase !== "verification") return;

    const completesAt = Date.now() + 3_000;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((completesAt - Date.now()) / 1_000));
      setSecondsRemaining(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        setPhase("complete");
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [phase]);

  if (!partner) throw notFound();

  const submitRegistration = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    try {
      const result = registerSimulatedPartnerSide(partner.id);
      if (!result.supported) {
        setError(result.reason);
        return;
      }
      setSecondsRemaining(3);
      setPhase("verification");
    } catch (registrationError) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : "Registrasi simulasi gagal.",
      );
    }
  };

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:py-14">
      <div className="mx-auto max-w-xl space-y-6">
        <div
          role="alert"
          className="rounded-xl border border-warning/30 bg-warning-soft px-4 py-3 text-center text-sm font-bold text-gold-dark"
        >
          SIMULASI: ini bukan situs mitra sebenarnya
        </div>

        <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3 border-b pb-5">
            <PartnerMark partner={partner} size="lg" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Portal mitra simulasi
              </p>
              <h1 className="text-xl font-extrabold text-navy">{partner.name}</h1>
            </div>
          </div>

          {phase === "registration" ? (
            <div className="pt-6">
              <h2 className="text-lg font-bold text-navy">
                Daftar akun investor di {partner.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Formulir demo ini tidak meminta kata sandi dan tidak membuat akun mitra sungguhan.
              </p>

              <form className="mt-6 space-y-4" onSubmit={submitRegistration}>
                <div>
                  <label
                    htmlFor="partner-investor-name"
                    className="text-sm font-semibold text-navy"
                  >
                    Nama
                  </label>
                  <Input
                    id="partner-investor-name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <label
                    htmlFor="partner-investor-email"
                    className="text-sm font-semibold text-navy"
                  >
                    Email
                  </label>
                  <Input
                    id="partner-investor-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="mt-1.5"
                  />
                </div>
                <label className="flex items-start gap-2 text-sm leading-relaxed text-foreground/80">
                  <input
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-1 size-4 accent-gold"
                  />
                  <span>Saya menyetujui simulasi registrasi akun mitra untuk keperluan demo.</span>
                </label>
                {error && (
                  <p className="text-sm text-destructive" role="alert">
                    {error}
                  </p>
                )}
                <Button type="submit" variant="gold" className="w-full">
                  Selesaikan registrasi (simulasi)
                </Button>
              </form>
            </div>
          ) : (
            <div className="space-y-5 pt-6 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-beige text-gold-dark">
                <span className="text-xl font-extrabold" aria-hidden="true">
                  {phase === "verification" ? secondsRemaining : "✓"}
                </span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy">
                  {phase === "verification"
                    ? "Verifikasi sedang diproses di mitra"
                    : "Registrasi simulasi selesai"}
                </h2>
                {phase === "verification" ? (
                  <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
                    Perkiraan selesai dalam {secondsRemaining} detik.
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Kembali ke EXIT dan periksa status untuk menyinkronkan akun mitra ini.
                  </p>
                )}
              </div>
              {phase === "complete" && (
                <Button
                  type="button"
                  variant="gold"
                  className="w-full"
                  onClick={() => window.location.assign(returnPath)}
                >
                  Kembali ke EXIT
                </Button>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
