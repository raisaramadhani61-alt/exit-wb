import type { Grade, Listing, PaymentStatus, RiskLevel, RiskProfile } from "./types";

/**
 * Simulated, indicative compatibility score between an investor's risk profile
 * and an investment position. It is NOT a suitability guarantee.
 *
 * Weights: risk classification 40%, remaining tenor 25%, payment status 20%,
 * grade / return characteristics 15%.
 */
const RISK_FIT: Record<RiskProfile, Record<RiskLevel, number>> = {
  Konservatif: { Rendah: 1, Sedang: 0.55, Tinggi: 0.15 },
  Moderat: { Rendah: 0.85, Sedang: 1, Tinggi: 0.45 },
  Agresif: { Rendah: 0.6, Sedang: 0.85, Tinggi: 1 },
};

const PREFERRED_TENOR: Record<RiskProfile, number> = {
  Konservatif: 6,
  Moderat: 12,
  Agresif: 24,
};

const PAYMENT_FIT: Record<RiskProfile, Record<PaymentStatus, number>> = {
  Konservatif: { Lancar: 1, "Dalam Perhatian": 0.2 },
  Moderat: { Lancar: 1, "Dalam Perhatian": 0.45 },
  Agresif: { Lancar: 1, "Dalam Perhatian": 0.7 },
};

const GRADE_SCORE: Record<Grade, number> = { A: 1, "A-": 0.92, "B+": 0.8, B: 0.66 };

export type MatchInput = Pick<
  Listing,
  "riskLevel" | "tenorRemaining" | "paymentStatus" | "grade" | "returnRate"
>;

export function tenorFit(profile: RiskProfile, tenor: number): number {
  const pref = PREFERRED_TENOR[profile];
  if (tenor <= pref) return 1;
  return Math.max(0, 1 - (tenor - pref) * 0.08);
}

export function characteristicFit(profile: RiskProfile, grade: Grade, returnRate: number): number {
  const g = GRADE_SCORE[grade];
  const r = Math.min(1, Math.max(0, (returnRate - 9) / 5));
  if (profile === "Konservatif") return g;
  if (profile === "Agresif") return 0.4 * g + 0.6 * r;
  return 0.7 * g + 0.3 * r;
}

export function matchScore(profile: RiskProfile, l: MatchInput): number {
  const raw =
    0.4 * RISK_FIT[profile][l.riskLevel] +
    0.25 * tenorFit(profile, l.tenorRemaining) +
    0.2 * PAYMENT_FIT[profile][l.paymentStatus] +
    0.15 * characteristicFit(profile, l.grade, l.returnRate);
  return Math.round(Math.min(98, Math.max(30, raw * 100)));
}

export type MatchLevel = "high" | "moderate" | "low";

/** High ≥ 80 (green), moderate 65–79 (gold), low < 65 (orange). */
export function matchLevel(score: number): MatchLevel {
  if (score >= 80) return "high";
  if (score >= 65) return "moderate";
  return "low";
}

export const MATCH_LABEL: Record<MatchLevel, string> = {
  high: "Sangat Sesuai",
  moderate: "Cukup Sesuai",
  low: "Kurang Sesuai",
};

export interface MatchReason {
  ok: boolean;
  text: string;
}

export function matchReasons(profile: RiskProfile, l: MatchInput): MatchReason[] {
  const reasons: MatchReason[] = [];
  const rf = RISK_FIT[profile][l.riskLevel];
  reasons.push({
    ok: rf >= 0.8,
    text:
      rf >= 0.8
        ? `Tingkat risiko ${l.riskLevel.toLowerCase()} selaras dengan profil ${profile} Anda.`
        : `Tingkat risiko ${l.riskLevel.toLowerCase()} kurang selaras dengan profil ${profile} Anda.`,
  });
  const tf = tenorFit(profile, l.tenorRemaining);
  reasons.push({
    ok: tf >= 0.9,
    text:
      tf >= 0.9
        ? `Sisa tenor ${l.tenorRemaining} bulan sesuai horizon investasi ≤ ${PREFERRED_TENOR[profile]} bulan.`
        : `Sisa tenor ${l.tenorRemaining} bulan melebihi horizon ideal ≤ ${PREFERRED_TENOR[profile]} bulan.`,
  });
  reasons.push({
    ok: l.paymentStatus === "Lancar",
    text:
      l.paymentStatus === "Lancar"
        ? "Riwayat pembayaran lancar tanpa keterlambatan."
        : "Status pembayaran Dalam Perhatian — terdapat keterlambatan pembayaran.",
  });
  const cf = characteristicFit(profile, l.grade, l.returnRate);
  reasons.push({
    ok: cf >= 0.75,
    text:
      cf >= 0.75
        ? `Grade ${l.grade} dan imbal hasil ${l.returnRate.toString().replace(".", ",")}% p.a. sesuai karakteristik yang Anda cari.`
        : `Grade ${l.grade} berada di bawah preferensi kualitas profil ${profile}.`,
  });
  return reasons;
}
