import { z } from "zod";

export const accountSchema = z
  .object({
    name: z.string().trim().min(2, "Nama lengkap minimal 2 karakter.").max(100),
    email: z.string().trim().email("Masukkan email yang valid.").max(255),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{9,15}$/, "Nomor telepon harus berisi 9–15 digit."),
    password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(128),
    confirm: z.string(),
    consent: z.literal(true, {
      errorMap: () => ({ message: "Baca dan setujui ketentuan terlebih dahulu." }),
    }),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Konfirmasi kata sandi tidak sama.",
    path: ["confirm"],
  });

export const otpSchema = z.string().regex(/^\d{6}$/, "Masukkan 6 digit kode OTP.");
export const identitySchema = z.object({
  nik: z.string().regex(/^\d{16}$/, "NIK harus berisi tepat 16 digit angka."),
  birthplace: z.string().trim().min(2, "Isi tempat lahir.").max(100),
  birthDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Isi tanggal lahir yang valid.")
    .refine((v) => {
      const date = new Date(`${v}T00:00:00`);
      return Number.isFinite(date.getTime()) && date <= new Date() && date.getFullYear() >= 1900;
    }, "Tanggal lahir tidak valid atau berada di masa depan."),
  occupation: z.enum(["Karyawan Swasta", "PNS", "Mahasiswa/Pelajar", "Lain-lain"], {
    errorMap: () => ({ message: "Pilih pekerjaan Anda." }),
  }),
  ktp: z.string().min(1, "Unggah foto KTP terlebih dahulu."),
  selfie: z.string().min(1, "Ambil foto wajah atau unggah selfie terlebih dahulu."),
});

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const OTP_RESEND_SECONDS = 30;
export function validatePhoto(file: { type: string; size: number }): string | null {
  if (!file.type.startsWith("image/")) return "Pilih file gambar yang valid.";
  if (file.size === 0 || file.size > MAX_PHOTO_BYTES) return "Ukuran gambar maksimal 5 MB.";
  return null;
}
