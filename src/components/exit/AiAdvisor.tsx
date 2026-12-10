import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { InstrumentBadge, matchBarClass, matchTextClass } from "./ui";
import { getAiRecommendations } from "@/lib/exit/advisor.functions";
import type { AdvisorRecommendation } from "@/lib/exit/advisor.schema";
import { formatPercent, formatRupiah } from "@/lib/exit/format";
import { projectImage } from "@/lib/exit/images";
import { listingMatch, partnerName } from "@/lib/exit/selectors";
import { useExit } from "@/lib/exit/store";
import { cn } from "@/lib/utils";

const GOAL_CHIPS = [
  "Pendapatan pasif yang stabil setiap bulan",
  "Dana pendidikan anak dalam 1 tahun",
  "Tenor pendek, maksimal 6 bulan",
  "Imbal hasil setinggi mungkin, siap risiko lebih tinggi",
  "Diversifikasi ke sektor kesehatan & infrastruktur",
];

const BUDGETS: { label: string; value: number | null }[] = [
  { label: "Tidak ditentukan", value: null },
  { label: "≤ Rp25 juta", value: 25_000_000 },
  { label: "≤ Rp50 juta", value: 50_000_000 },
  { label: "≤ Rp100 juta", value: 100_000_000 },
  { label: "≤ Rp200 juta", value: 200_000_000 },
];

const HORIZONS: { label: string; value: number | null }[] = [
  { label: "Fleksibel", value: null },
  { label: "≤ 6 bulan", value: 6 },
  { label: "≤ 12 bulan", value: 12 },
  { label: "≤ 24 bulan", value: 24 },
];

interface Result {
  summary: string;
  notes: string;
  recommendations: AdvisorRecommendation[];
}

function ChoiceRow<T>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { label: string; value: T }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <p className="text-sm font-bold text-navy">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.label}
            type="button"
            onClick={() => onChange(o.value)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
              value === o.value
                ? "border-gold bg-beige text-gold-dark"
                : "border-border bg-card text-foreground/75 hover:border-gold/50",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function AiAdvisor({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const s = useExit();
  const run = useServerFn(getAiRecommendations);
  const [goals, setGoals] = useState("");
  const [budget, setBudget] = useState<number | null>(null);
  const [horizon, setHorizon] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);

  const candidates = useMemo(
    () =>
      s.listings
        .filter((l) => !l.mine && l.status === "Tersedia")
        .slice(0, 40)
        .map((l) => ({
          id: l.id,
          title: l.title,
          instrument: l.instrument,
          partner: partnerName(s, l.partnerId),
          sector: l.sector,
          location: l.location,
          transferPrice: l.transferPrice,
          remainingPrincipal: l.remainingPrincipal,
          returnRate: l.returnRate,
          tenorRemaining: l.tenorRemaining,
          grade: l.grade,
          riskLevel: l.riskLevel,
          paymentStatus: l.paymentStatus,
          matchScore: listingMatch(s, l),
        })),
    [s],
  );

  const submit = async () => {
    if (goals.trim().length < 10) {
      setError("Ceritakan tujuan investasi Anda minimal 10 karakter.");
      return;
    }
    if (!candidates.length) {
      setError("Belum ada penawaran yang tersedia di Marketplace.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await run({
        data: {
          goals: goals.trim(),
          riskProfile: s.user.riskProfile,
          budget,
          horizonMonths: horizon,
          candidates,
        },
      });
      if (res.ok) setResult(res);
      else setError(res.error);
    } catch {
      setError("Tidak dapat menghubungi layanan rekomendasi. Periksa koneksi Anda lalu coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto border-l bg-background p-0 sm:max-w-[560px] [&>button]:z-20 [&>button]:text-on-navy"
      >
        <div className="sticky top-0 z-10 border-b bg-sidebar-gradient px-6 py-5 text-on-navy">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-gold-gradient text-navy">
              <Sparkles className="size-5" />
            </span>
            <div>
              <SheetTitle className="text-lg font-bold text-on-navy">Rekomendasi AI</SheetTitle>
              <SheetDescription className="text-sm text-on-navy-muted">
                Ceritakan tujuan investasi Anda, kami pilihkan penawaran yang sesuai.
              </SheetDescription>
            </div>
          </div>
        </div>

        <div className="space-y-6 p-6">
          {!result && (
            <>
              <div>
                <label htmlFor="ai-goals" className="text-sm font-bold text-navy">
                  Apa tujuan investasi Anda?
                </label>
                <textarea
                  id="ai-goals"
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  maxLength={1500}
                  rows={5}
                  disabled={loading}
                  placeholder="Contoh: Saya ingin pendapatan pasif stabil untuk dana pendidikan anak tahun depan, tidak nyaman dengan risiko tinggi."
                  className="mt-2 w-full resize-none rounded-xl border bg-card p-3.5 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-gold/70 focus:ring-2 focus:ring-gold/20"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  {GOAL_CHIPS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      disabled={loading}
                      onClick={() => setGoals((g) => (g.trim() ? `${g.trim()}. ${c}` : c))}
                      className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-foreground/75 hover:bg-beige hover:text-gold-dark"
                    >
                      + {c}
                    </button>
                  ))}
                </div>
              </div>

              <ChoiceRow
                label="Anggaran per posisi"
                options={BUDGETS}
                value={budget}
                onChange={setBudget}
              />
              <ChoiceRow
                label="Horizon investasi"
                options={HORIZONS}
                value={horizon}
                onChange={setHorizon}
              />

              <div className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm">
                <span className="text-foreground/75">Profil risiko Anda</span>
                <span className="font-bold text-navy">{s.user.riskProfile}</span>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              <Button
                variant="gold"
                size="lg"
                className="w-full"
                onClick={submit}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" /> Menganalisis {candidates.length} penawaran…
                  </>
                ) : (
                  <>
                    <Sparkles /> Dapatkan Rekomendasi
                  </>
                )}
              </Button>
              {loading && (
                <p className="text-center text-xs text-muted-foreground">
                  Biasanya memerlukan 20–40 detik.
                </p>
              )}
            </>
          )}

          {result && (
            <>
              <div className="rounded-xl border border-gold/30 bg-beige/50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-gold-dark">
                  Ringkasan
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-foreground/85">
                  {result.summary}
                </p>
              </div>

              <ol className="space-y-4">
                {result.recommendations.map((r, i) => {
                  const l = s.listings.find((x) => x.id === r.listingId);
                  if (!l) return null;
                  return (
                    <li key={r.listingId} className="exit-card overflow-hidden">
                      <div className="flex gap-3 p-4">
                        <img
                          src={projectImage(l.image)}
                          alt=""
                          width={1024}
                          height={640}
                          loading="lazy"
                          className="size-16 shrink-0 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-bold leading-snug text-navy">
                              <span className="mr-1 text-gold-dark">{i + 1}.</span>
                              {l.title}
                            </p>
                            <span
                              className={cn(
                                "num shrink-0 text-lg font-extrabold",
                                matchTextClass(r.fit),
                              )}
                            >
                              {r.fit}%
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                            <InstrumentBadge instrument={l.instrument} variant="soft" />
                            <span className="num">{formatRupiah(l.transferPrice)}</span>
                            <span>·</span>
                            <span className="num">{formatPercent(l.returnRate)} p.a.</span>
                            <span>·</span>
                            <span>{l.tenorRemaining} bln</span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                            <div
                              className={cn("h-full rounded-full", matchBarClass(r.fit))}
                              style={{ width: `${r.fit}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="space-y-3 border-t bg-ivory/60 px-4 py-3.5">
                        {r.headline && (
                          <p className="text-sm font-semibold text-navy">{r.headline}</p>
                        )}
                        <ul className="space-y-1.5">
                          {r.reasons.map((t) => (
                            <li key={t} className="flex gap-2 text-sm text-foreground/80">
                              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                              {t}
                            </li>
                          ))}
                          {r.considerations.map((t) => (
                            <li key={t} className="flex gap-2 text-sm text-foreground/80">
                              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                              {t}
                            </li>
                          ))}
                        </ul>
                        <Link
                          to="/marketplace/$listingId"
                          params={{ listingId: l.id }}
                          onClick={() => onOpenChange(false)}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-gold-dark hover:text-gold"
                        >
                          Lihat Detail & Analisis Risiko <ArrowRight className="size-4" />
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <p className="rounded-lg bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                {result.notes ||
                  "Rekomendasi AI bersifat informatif dan bukan jaminan imbal hasil maupun perlindungan dari kerugian."}{" "}
                Tinjau analisis risiko EXIT pada setiap penawaran sebelum mengajukan take-over.
              </p>

              <Button variant="goldOutline" className="w-full" onClick={() => setResult(null)}>
                <RotateCcw /> Ubah Tujuan & Coba Lagi
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
