import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { requireSupabaseConfig } from "@/integrations/supabase/client";
import type { KycProfileRow } from "@/integrations/supabase/types";

export type { KycStatus } from "@/integrations/supabase/types";
export type KycRow = KycProfileRow;

export function validNik(nik: string) {
  if (!/^\d{16}$/.test(nik)) return false;
  const day = +nik.slice(6, 8) % 40,
    mon = +nik.slice(8, 10);
  return day >= 1 && day <= 31 && mon >= 1 && mon <= 12;
}
export function nikMatchesBirth(nik: string, iso: string) {
  let day = +nik.slice(6, 8);
  if (day > 40) day -= 40;
  const d = new Date(iso + "T00:00:00Z");
  return (
    day === d.getUTCDate() &&
    +nik.slice(8, 10) === d.getUTCMonth() + 1 &&
    +nik.slice(10, 12) === d.getUTCFullYear() % 100
  );
}

export async function submitKyc(p: {
  nama: string;
  telepon: string;
  nik: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  pekerjaan: string;
  ktp: Blob;
  selfie: Blob;
  face_score: number;
}) {
  requireSupabaseConfig();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("Silakan login terlebih dahulu.");
  if (!validNik(p.nik)) throw new Error("NIK harus 16 digit dan valid.");
  if (!nikMatchesBirth(p.nik, p.tanggal_lahir))
    throw new Error("NIK tidak sesuai dengan tanggal lahir.");
  const ktp_path = `${user.id}/ktp.jpg`,
    selfie_path = `${user.id}/selfie.jpg`;
  for (const [path, blob] of [
    [ktp_path, p.ktp],
    [selfie_path, p.selfie],
  ] as const) {
    const { error } = await supabase.storage
      .from("kyc-documents")
      .upload(path, blob, { upsert: true, contentType: blob.type || "image/jpeg" });
    if (error) throw new Error("Gagal mengunggah dokumen. Coba lagi.");
  }
  const { error } = await supabase.from("kyc_profiles").upsert({
    user_id: user.id,
    email: user.email ?? null,
    nama: p.nama,
    telepon: p.telepon,
    nik: p.nik,
    tempat_lahir: p.tempat_lahir,
    tanggal_lahir: p.tanggal_lahir,
    pekerjaan: p.pekerjaan,
    kyc_status: "pending",
    face_score: p.face_score,
    ktp_path,
    selfie_path,
  });
  if (error)
    throw new Error(
      error.code === "23505" ? "NIK sudah terdaftar." : "Gagal menyimpan data. Coba lagi.",
    );
}

export async function getMyKyc(): Promise<KycRow | null> {
  requireSupabaseConfig();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) return null;
  const { data, error } = await supabase
    .from("kyc_profiles")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Pakai di banner status dan untuk menonaktifkan tombol transaksi sebelum approved. */
export function useKycStatus() {
  const [row, setRow] = useState<KycRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setRow(await getMyKyc());
    } catch (cause) {
      setRow(null);
      setError(cause instanceof Error ? cause.message : "Status KYC tidak dapat dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);
  return {
    row,
    status: row?.kyc_status ?? null,
    approved: row?.kyc_status === "approved",
    loading,
    error,
    reload,
  };
}

// ---------- Khusus admin (dijaga RLS di server) ----------
export async function isAdmin(): Promise<boolean> {
  requireSupabaseConfig();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) return false;
  const { data, error } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
  if (error) throw error;
  return data === true;
}
export async function listKyc(): Promise<KycRow[]> {
  const { data, error } = await supabase
    .from("kyc_profiles")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
}
export async function signedUrl(path: string) {
  const { data, error } = await supabase.storage.from("kyc-documents").createSignedUrl(path, 60);
  if (error) throw error;
  return data?.signedUrl;
}
export async function reviewKyc(userId: string, action: "approved" | "rejected", reason?: string) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) throw userError;
  if (!user) throw new Error("no session");
  const { error } = await supabase
    .from("kyc_profiles")
    .update({
      kyc_status: action,
      rejection_reason: action === "rejected" ? (reason ?? null) : null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("user_id", userId);
  if (error) throw error;
  const { error: reviewError } = await supabase
    .from("kyc_reviews")
    .insert({ user_id: userId, admin_id: user.id, action, reason: reason ?? null });
  if (reviewError) throw reviewError;
}
