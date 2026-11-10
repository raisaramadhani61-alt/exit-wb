import { z } from "zod";

/** Client-safe contract for the AI goal-based recommendation feature. */
export const candidateSchema = z.object({
  id: z.string().max(64),
  title: z.string().max(160),
  instrument: z.enum(["P2P", "SCF"]),
  partner: z.string().max(60),
  sector: z.string().max(40),
  location: z.string().max(60),
  transferPrice: z.number().nonnegative(),
  remainingPrincipal: z.number().nonnegative(),
  returnRate: z.number().min(0).max(100),
  tenorRemaining: z.number().int().min(0).max(120),
  grade: z.string().max(4),
  riskLevel: z.enum(["Rendah", "Sedang", "Tinggi"]),
  paymentStatus: z.enum(["Lancar", "Dalam Perhatian"]),
  matchScore: z.number().int().min(0).max(100),
});

export const advisorInputSchema = z.object({
  goals: z.string().trim().min(10, "Ceritakan tujuan Anda minimal 10 karakter.").max(1500),
  riskProfile: z.enum(["Konservatif", "Moderat", "Agresif"]),
  budget: z.number().int().positive().max(100_000_000_000).nullable(),
  horizonMonths: z.number().int().positive().max(120).nullable(),
  candidates: z.array(candidateSchema).min(1).max(40),
});

export type AdvisorCandidate = z.infer<typeof candidateSchema>;
export type AdvisorInput = z.infer<typeof advisorInputSchema>;

export interface AdvisorRecommendation {
  listingId: string;
  fit: number;
  headline: string;
  reasons: string[];
  considerations: string[];
}

export type AdvisorResult =
  | { ok: true; summary: string; notes: string; recommendations: AdvisorRecommendation[] }
  | { ok: false; error: string };
