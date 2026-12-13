import { supabase } from "@/integrations/supabase/client";
import type { Offer } from "../types";

export async function saveSharedOffer(offer: Offer) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Pengguna belum login ke Supabase.");
  }

  const row = {
    id: offer.id,
    user_id: user.id,
    seller_name:
      offer.sellerName?.trim() ||
      user.user_metadata?.["full_name"] ||
      user.email?.split("@")[0] ||
      "Investor EXIT",
    position_id: offer.positionId,
    title: offer.title,
    instrument: offer.instrument,
    partner_id: offer.partnerId,
    original_investment: offer.originalInvestment,
    outstanding: offer.outstanding,
    asking_price: offer.askingPrice,
    tenor_remaining: offer.tenorRemaining,
    image: offer.image ?? null,
    sector: offer.sector ?? null,
    location: offer.location ?? null,
    return_rate: offer.returnRate ?? null,
    tenor_total: offer.tenorTotal ?? null,
    payment_status: offer.paymentStatus ?? null,
    grade: offer.grade ?? null,
    status: offer.status,
    created_at: offer.createdAt,
    note: offer.note ?? null,
    reject_reason: offer.rejectReason ?? null,
    listing_id: offer.listingId ?? null,
    negotiation_id: offer.negotiationId ?? null,
    transaction: offer.transaction ?? null,
    updated_at: new Date().toISOString(),
  };

  const { error } = await (supabase as any)
    .from("offers")
    .upsert(row, { onConflict: "id" });

  if (error) throw error;

  return user.id;
}

export async function fetchSharedOffers(): Promise<Offer[]> {
  const { data, error } = await (supabase as any)
    .from("offers")
    .select("*")
    .in("status", [
      "Dipublikasikan",
      "Dalam Negosiasi",
      "Selesai",
    ]);

  if (error) throw error;

  return (data ?? []).map((row: any) => ({
    id: row.id,
    ownerId: row.user_id,
    sellerName: row.seller_name ?? "Investor EXIT",
    positionId: row.position_id,
    title: row.title,
    instrument: row.instrument,
    partnerId: row.partner_id,
    originalInvestment: Number(row.original_investment),
    outstanding: Number(row.outstanding),
    askingPrice: Number(row.asking_price),
    tenorRemaining: Number(row.tenor_remaining),
    image: row.image ?? undefined,
    sector: row.sector ?? undefined,
    location: row.location ?? undefined,
    returnRate: row.return_rate == null ? undefined : Number(row.return_rate),
    tenorTotal: row.tenor_total == null ? undefined : Number(row.tenor_total),
    paymentStatus: row.payment_status ?? undefined,
    grade: row.grade ?? undefined,
    status: row.status,
    createdAt: row.created_at,
    note: row.note ?? undefined,
    rejectReason: row.reject_reason ?? undefined,
    listingId: row.listing_id ?? undefined,
    negotiationId: row.negotiation_id ?? undefined,
    transaction: row.transaction ?? undefined,
  }));
}