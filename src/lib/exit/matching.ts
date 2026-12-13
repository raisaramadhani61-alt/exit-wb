
import type { Grade, Listing, PaymentStatus, RiskLevel, RiskProfile } from "./types";

/**
 * Simulated indicative compatibility score.
 * This is not a suitability guarantee or a validated investment model.
 *
 * Weights:
 * Risk classification: 40%
 * Remaining tenor: 25%
 * Payment status: 20%
 * Grade / return characteristics: 15%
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

const GRADE_SCORE: Record<Grade, number> = {
  A: 1,
  "A-": 0.92,
  "B+": 0.8,
  B: 0.66,
};

export type MatchInput = Pick<
  Listing,
  "riskLevel" | "tenorRemaining" | "paymentStatus" | "grade" | "returnRate"
>;

export interface MatchFactor {
  key: "risk" | "tenor" | "payment" | "characteristics";
  label: string;
  weight: number;
  fit: number;
  contribution: number;
}

export interface MatchBreakdown {
  score: number;
  factors: MatchFactor[];
}

export function tenorFit(profile: RiskProfile, tenor: number): number {
  const preferredTenor = PREFERRED_TENOR[profile];

  if (tenor <= preferredTenor) return 1;

  return Math.max(0, 1 - (tenor - preferredTenor) * 0.08);
}

export function characteristicFit(
  profile: RiskProfile,
  grade: Grade,
  returnRate: number,
): number {
  const gradeScore = GRADE_SCORE[grade];
  const returnScore = Math.min(1, Math.max(0, (returnRate - 9) / 5));

  if (profile === "Konservatif") return gradeScore;
  if (profile === "Agresif") return 0.4 * gradeScore + 0.6 * returnScore;

  return 0.7 * gradeScore + 0.3 * returnScore;
}

/**
 * Returns the score and the weighted contribution of each factor.
 * Each contribution is expressed in percentage points.
 */
export function matchBreakdown(
  profile: RiskProfile,
  listing: MatchInput,
): MatchBreakdown {
  const factors: MatchFactor[] = [
    {
      key: "risk",
      label: "Kesesuaian tingkat risiko",
      weight: 40,
      fit: RISK_FIT[profile][listing.riskLevel],
      contribution: 0,
    },
    {
      key: "tenor",
      label: "Kesesuaian sisa tenor",
      weight: 25,
      fit: tenorFit(profile, listing.tenorRemaining),
      contribution: 0,
    },
    {
      key: "payment",
      label: "Status pembayaran",
      weight: 20,
      fit: PAYMENT_FIT[profile][listing.paymentStatus],
      contribution: 0,
    },
    {
      key: "characteristics",
      label: "Grade dan imbal hasil",
      weight: 15,
      fit: characteristicFit(
        profile,
        listing.grade,
        listing.returnRate,
      ),
      contribution: 0,
    },
  ];

  const totalContribution = factors.reduce((total, factor) => {
    factor.contribution = factor.fit * factor.weight;
    return total + factor.contribution;
  }, 0);

  return {
    score: Math.round(totalContribution),
    factors,
  };
}

export function matchScore(profile: RiskProfile, listing: MatchInput): number {
  return matchBreakdown(profile, listing).score;
}

export type MatchLevel = "high" | "moderate" | "low";

/** High >= 80, moderate 65–79, low < 65. */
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

export function matchReasons(
  profile: RiskProfile,
  listing: MatchInput,
): MatchReason[] {
  const reasons: MatchReason[] = [];

  const riskFit = RISK_FIT[profile][listing.riskLevel];

  reasons.push({
    ok: riskFit >= 0.8,
    text:
      riskFit >= 0.8
        ? `Tingkat risiko ${listing.riskLevel.toLowerCase()} selaras dengan profil ${profile} Anda.`
        : `Tingkat risiko ${listing.riskLevel.toLowerCase()} kurang selaras dengan profil ${profile} Anda.`,
  });

  const remainingTenorFit = tenorFit(profile, listing.tenorRemaining);

  reasons.push({
    ok: remainingTenorFit >= 0.9,
    text:
      remainingTenorFit >= 0.9
        ? `Sisa tenor ${listing.tenorRemaining} bulan sesuai horizon investasi ≤ ${PREFERRED_TENOR[profile]} bulan.`
        : `Sisa tenor ${listing.tenorRemaining} bulan melebihi horizon ideal ≤ ${PREFERRED_TENOR[profile]} bulan.`,
  });

  reasons.push({
    ok: listing.paymentStatus === "Lancar",
    text:
      listing.paymentStatus === "Lancar"
        ? "Riwayat pembayaran lancar tanpa keterlambatan."
        : "Status pembayaran Dalam Perhatian — terdapat keterlambatan pembayaran.",
  });

  const characteristics = characteristicFit(
    profile,
    listing.grade,
    listing.returnRate,
  );

  reasons.push({
    ok: characteristics >= 0.75,
    text:
      characteristics >= 0.75
        ? `Grade ${listing.grade} dan imbal hasil ${listing.returnRate.toString().replace(".", ",")}% p.a. sesuai karakteristik yang Anda cari.`
        : `Grade ${listing.grade} berada di bawah preferensi kualitas profil ${profile}.`,
  });

  return reasons;
}
