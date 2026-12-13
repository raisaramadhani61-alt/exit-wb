import {
  Link,
  Outlet,
  createFileRoute,
  notFound,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { PartnerMark } from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  mockPartnerAdapter,
  registerSimulatedPartnerSide,
} from "@/lib/exit/integrations/mock-adapter";
import { useExit } from "@/lib/exit/store";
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
    investorId: typeof search["investorId"] === "string" ? search["investorId"] : "",
  }),
  head: () => ({
    meta: [{ title: "Registrasi Mitra Simulasi — EXIT" }, { name: "robots", content: "noindex" }],
  }),
  component: SimulatedPartnerRegistration,
});
function SimulatedPartnerRegistration() {
  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  if (pathname.includes("/transaksi/")) {
    return <Outlet />;
  }

  return <SimulatedPartnerRegistrationPage />;
}
function SimulatedPartnerRegistrationPage() {
  const { partnerId } = Route.useParams();
  const { investorId: requestedInvestorId, returnPath } = Route.useSearch();
  const { user } = useExit();
  const authenticatedInvestorId = user.email.trim().toLowerCase();
  const identityMatches =
    !!authenticatedInvestorId &&
    !!requestedInvestorId.trim() &&
    requestedInvestorId.trim().toLowerCase() === authenticatedInvestorId;
  const partner = partners.find((item) => item.id === partnerId);
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState<"registration" | "verification" | "login" | "complete">(
    "registration",
  );
  const [secondsRemaining, setSecondsRemaining] = useState(3);
  const [loginLoading, setLoginLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (phase !== "verification") return;

    const completesAt = Date.now() + 3_000;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((completesAt - Date.now()) / 1_000));
      setSecondsRemaining(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        setPhase("login");
      }
    }, 100);

    return () => window.clearInterval(timer);
  }, [phase]);

  if (!partner) throw notFound();

  const partnerWebsiteUrl =
    partner.website && partner.website !== "Tidak tersedia"
      ? partner.website.startsWith("http")
        ? partner.website
        : `https://${partner.website}`
      : null;

  const submitRegistration = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (!identityMatches) {
      setError(
        "Identitas Buyer tidak cocok dengan akun EXIT yang sedang login. Kembali ke EXIT dan mulai ulang proses registrasi.",
      );
      return;
    }
    try {
      const result = registerSimulatedPartnerSide(partner.id, authenticatedInvestorId);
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

  const submitLogin = async () => {
    setError(null);
    if (!identityMatches) {
      setError("Identitas Buyer tidak cocok dengan akun EXIT.");
      return;
    }
    setLoginLoading(true);
    try {
      const result = await mockPartnerAdapter.verifyPartnerAccount(
        partner.id,
        authenticatedInvestorId,
      );
      if (!result.supported) {
        setError(result.reason);
        return;
      }
      if (result.data.connectionStatus !== "connected") {
        setError("Akun mitra belum terverifikasi. Silakan tunggu dan coba periksa kembali.");
        return;
      }
      setPhase("complete");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Login simulasi gagal.");
    } finally {
      setLoginLoading(false);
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
                    Email akun EXIT
                  </label>
                  <Input
                    id="partner-investor-email"
                    type="email"
                    autoComplete="email"
                    value={user.email}
                    readOnly
                    disabled
                    className="mt-1.5"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Identitas ini digunakan untuk mengikat registrasi simulasi ke Buyer yang sedang
                    login.
                  </p>
                </div>
                {!identityMatches && (
                  <p className="text-sm text-destructive" role="alert">
                    Identitas Buyer tidak cocok atau tidak tersedia. Silakan kembali ke EXIT dan
                    mulai ulang proses.
                  </p>
                )}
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
                <Button type="submit" variant="gold" className="w-full" disabled={!identityMatches}>
                  Selesaikan registrasi (simulasi)
                </Button>
              </form>
            </div>
          ) : phase === "verification" ? (
            <div className="space-y-5 pt-6 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-beige text-gold-dark">
                <span className="text-xl font-extrabold" aria-live="polite">
                  {secondsRemaining}
                </span>
              </div>
              <h2 className="text-lg font-bold text-navy">Verifikasi sedang diproses</h2>
              <p className="text-sm text-muted-foreground">
                Menunggu proses verifikasi simulasi dari mitra.
              </p>
            </div>
          ) : phase === "login" ? (
            <div className="space-y-5 pt-6">
              <div className="text-center">
                <h2 className="text-lg font-bold text-navy">Login akun {partner.name}</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Registrasi selesai. Lanjutkan login simulasi untuk memeriksa status akun.
                </p>
              </div>
              <div className="rounded-xl border bg-background p-4">
                <p className="text-xs font-semibold text-muted-foreground">EMAIL BUYER</p>
                <p className="mt-1 break-all text-sm font-semibold text-navy">{user.email}</p>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Demo ini tidak meminta atau menyimpan password mitra. Login hanya memeriksa status
                registrasi simulasi, bukan autentikasi pada sistem mitra sebenarnya.
              </p>
              {error && (
                <p className="text-sm text-destructive" role="alert">
                  {error}
                </p>
              )}
              <Button
                type="button"
                variant="gold"
                className="w-full"
                disabled={loginLoading || !identityMatches}
                onClick={submitLogin}
              >
                {loginLoading ? "Memeriksa akun..." : "Login ke akun mitra (simulasi)"}
              </Button>
            </div>
          ) : (
            <div className="space-y-5 pt-6 text-center">
              <div className="mx-auto grid size-14 place-items-center rounded-full bg-beige text-gold-dark">
                <span className="text-xl font-extrabold" aria-hidden="true">
                  ✓
                </span>
              </div>
              <div>
                <h2 className="text-lg font-bold text-navy">Akun mitra terhubung (simulasi)</h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Pemeriksaan data simulasi menunjukkan status akun terhubung. Ini bukan konfirmasi
                  autentikasi dari sistem mitra sebenarnya.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={!partnerWebsiteUrl}
                onClick={() => {
                  if (!partnerWebsiteUrl) return;
                  window.open(partnerWebsiteUrl, "_blank", "noopener,noreferrer");
                }}
              >
                Buka Website Mitra
              </Button>
              <p className="text-xs text-muted-foreground">
                {partnerWebsiteUrl
                  ? "Anda akan diarahkan langsung ke website mitra."
                  : "Website mitra belum tersedia di data Our Partners."}
              </p>
              <Button
                type="button"
                variant="gold"
                className="w-full"
                onClick={() => window.location.assign(returnPath)}
              >
                Kembali ke EXIT
              </Button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
