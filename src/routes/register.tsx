import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2 } from "lucide-react";
import { AuthShell } from "@/components/exit/auth/AuthShell";
import { Field, PasswordField } from "@/components/exit/auth/AuthFields";
import FaceMatch, { type FaceResult } from "@/components/auth/FaceMatch";
import TermsModal from "@/components/auth/TermsModal";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import {
  accountSchema,
  identitySchema,
  otpSchema,
  OTP_RESEND_SECONDS,
  validatePhoto,
} from "@/lib/exit/auth-validation";
import { completeRegistration, getState, updateProfile } from "@/lib/exit/store";
import { requireSupabaseConfig, supabase } from "@/integrations/supabase/client";
import { submitKyc } from "@/lib/kyc";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Daftar Akun — EXIT" },
      {
        name: "description",
        content: "Daftar akun EXIT dalam tiga tahap: data akun, verifikasi OTP, dan identitas.",
      },
      { property: "og:title", content: "Daftar Akun — EXIT" },
      {
        property: "og:description",
        content: "Pendaftaran tiga tahap untuk memulai perjalanan investasi di prototipe EXIT.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [account, setAccount] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [identity, setIdentity] = useState({
    nik: "",
    birthplace: "",
    birthDate: "",
    occupation: "",
  });
  const [ktp, setKtp] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [kycReady, setKycReady] = useState(false);
  const [otp, setOtp] = useState("");
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(OTP_RESEND_SECONDS);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (step !== 2 || countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [step, countdown]);

  function setAccountField(field: keyof typeof account, value: string) {
    setAccount((current) => ({ ...current, [field]: value }));
    setError("");
  }

  function setIdentityField(field: keyof typeof identity, value: string) {
    setIdentity((current) => ({ ...current, [field]: value }));
    setError("");
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (step === 1) {
      const result = accountSchema.safeParse({ ...account, consent });
      if (!result.success) {
        setError(result.error.issues[0]?.message ?? "Periksa data akun Anda.");
        return;
      }
      setBusy(true);
      try {
        requireSupabaseConfig();
        const { data, error: authError } = await supabase.auth.signUp({
          email: account.email.trim(),
          password: account.password,
          options: { data: { full_name: account.name.trim(), phone_number: account.phone.trim() } },
        });
        if (authError) throw authError;
        if (data.user?.identities?.length === 0) {
          throw new Error(
            "Email tidak dapat didaftarkan. Periksa alamat email atau masuk jika sudah memiliki akun.",
          );
        }
        setCountdown(OTP_RESEND_SECONDS);
        setStep(2);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Pendaftaran akun gagal. Coba lagi.");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (step === 2) {
      const result = otpSchema.safeParse(otp);
      if (!result.success) {
        setError("Masukkan 6 digit kode OTP.");
        return;
      }
      setBusy(true);
      try {
        requireSupabaseConfig();
        const { data, error: authError } = await supabase.auth.verifyOtp({
          email: account.email.trim(),
          token: otp,
          type: "signup",
        });
        if (authError) throw authError;

        if (!data.user?.id) {
          throw new Error("Identitas akun tidak ditemukan. Silakan coba login kembali.");
        }

        setAuthUserId(data.user.id);
        setStep(3);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Kode OTP tidak dapat diverifikasi.");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (step === 3 && !kycReady) {
      const result = identitySchema.safeParse({
        ...identity,
        ktp: ktp ? "uploaded" : "",
        selfie: "awaiting-face-match",
      });
      if (!result.success) {
        setError(result.error.issues[0]?.message ?? "Lengkapi identitas Anda.");
        return;
      }
      const photoError = ktp ? validatePhoto(ktp) : "Unggah foto KTP terlebih dahulu.";
      if (photoError) {
        setError(photoError);
        return;
      }
      setKycReady(true);
    }
  }

  async function resendOtp() {
    setError("");
    setBusy(true);
    try {
      requireSupabaseConfig();
      const { error: authError } = await supabase.auth.resend({
        type: "signup",
        email: account.email.trim(),
      });
      if (authError) throw authError;
      setOtp("");
      setCountdown(OTP_RESEND_SECONDS);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kode OTP tidak dapat dikirim ulang.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFaceResult(result: FaceResult) {
    if (!result.ok) {
      setError("Wajah tidak cocok dengan foto KTP. Periksa kembali foto dan coba lagi.");
      return;
    }
    if (!ktp) {
      setError("Unggah foto KTP terlebih dahulu.");
      return;
    }

    setError("");
    setBusy(true);
    try {
      await submitKyc({
        nama: account.name.trim(),
        telepon: account.phone.trim(),
        nik: identity.nik,
        tempat_lahir: identity.birthplace.trim(),
        tanggal_lahir: identity.birthDate,
        pekerjaan: identity.occupation,
        ktp,
        selfie: result.selfie,
        face_score: result.score,
      });
      if (!authUserId) {
        throw new Error("Identitas akun Supabase tidak ditemukan.");
      }
      completeRegistration({
        userId: authUserId,
        name: account.name.trim(),
        email: account.email.trim(),
        phone: account.phone.trim(),
        nationality: "WNI",
        idType: "KTP",
        idNumber: identity.nik,
        bank: getState().user.bank,
      });
      updateProfile({ birthDate: identity.birthDate, occupation: identity.occupation });
      setKtp(null);
      setAccount((current) => ({ ...current, password: "", confirm: "" }));
      setStep(4);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Pengiriman verifikasi KYC gagal. Coba lagi.",
      );
    } finally {
      setBusy(false);
    }
  }

  const titles = ["Buat akun EXIT", "Verifikasi email", "Lengkapi identitas"];

  return (
    <AuthShell>
      {step === 4 ? (
        <div className="auth-stage space-y-5 py-5 text-center">
          <CheckCircle2 className="mx-auto size-14 text-success" />
          <h1 className="text-2xl font-bold">Pendaftaran berhasil</h1>
          <p className="text-sm leading-6 text-muted-foreground">
            Selamat datang, {account.name}. Permohonan verifikasi identitas Anda sedang ditinjau.
          </p>
          <Button
            variant="gold"
            size="lg"
            className="auth-primary w-full"
            onClick={() => void navigate({ to: "/overview" })}
          >
            Masuk ke dashboard <ArrowRight />
          </Button>
        </div>
      ) : (
        <>
          <ol className="auth-step" aria-label="Tahap pendaftaran">
            {["Data akun", "OTP", "Identitas"].map((label, i) => (
              <li
                key={label}
                className="auth-step-item"
                data-active={step >= i + 1}
                aria-current={step === i + 1 ? "step" : undefined}
              >
                <span>{step > i + 1 ? <Check className="size-4" /> : i + 1}</span>
                {label}
              </li>
            ))}
          </ol>
          <div className="mb-6">
            <h1 className="text-2xl font-bold">{titles[step - 1]}</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {step === 1
                ? "Mulai perjalanan investasi Anda bersama EXIT."
                : step === 2
                  ? "Masukkan kode yang dikirim ke alamat email Anda."
                  : "Lengkapi data dan verifikasi kecocokan wajah dengan KTP."}
            </p>
          </div>
          <form onSubmit={(e) => void submit(e)} noValidate>
            <div key={step} className="auth-stage space-y-5">
              {step === 1 && (
                <>
                  <Field
                    id="full-name"
                    label="Nama lengkap"
                    autoComplete="name"
                    placeholder="Nama sesuai identitas"
                    value={account.name}
                    maxLength={100}
                    onChange={(e) => setAccountField("name", e.target.value)}
                  />
                  <Field
                    id="register-email"
                    label="Email"
                    type="email"
                    autoComplete="email"
                    placeholder="nama@email.com"
                    value={account.email}
                    maxLength={255}
                    onChange={(e) => setAccountField("email", e.target.value)}
                  />
                  <Field
                    id="phone"
                    label="No. telepon"
                    type="tel"
                    autoComplete="tel"
                    placeholder="081234567890"
                    value={account.phone}
                    maxLength={16}
                    onChange={(e) => setAccountField("phone", e.target.value)}
                  />
                  <PasswordField
                    id="register-password"
                    autoComplete="new-password"
                    placeholder="Minimal 8 karakter"
                    value={account.password}
                    onChange={(e) => setAccountField("password", e.target.value)}
                  />
                  <PasswordField
                    id="confirm-password"
                    label="Konfirmasi kata sandi"
                    autoComplete="new-password"
                    placeholder="Ulangi kata sandi"
                    value={account.confirm}
                    onChange={(e) => setAccountField("confirm", e.target.value)}
                  />
                  <div className="flex items-start gap-2">
                    <input
                      id="consent"
                      type="checkbox"
                      aria-label="Baca dan setujui syarat dan kebijakan privasi"
                      checked={consent}
                      readOnly
                      onClick={(e) => {
                        e.preventDefault();
                        setTermsOpen(true);
                      }}
                      className="mt-2 size-4 shrink-0 accent-gold"
                    />
                    <label
                      htmlFor="consent"
                      onClick={(e) => {
                        e.preventDefault();
                        setTermsOpen(true);
                      }}
                      className="cursor-pointer text-xs leading-6 text-muted-foreground"
                    >
                      Saya menyetujui <span className="underline">Syarat dan Ketentuan</span> dan{" "}
                      <span className="underline">Kebijakan Privasi</span>.
                    </label>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <p className="break-all text-sm text-muted-foreground">
                    Kode OTP dikirim ke <strong className="text-navy">{account.email}</strong>
                  </p>
                  <div>
                    <label htmlFor="otp" className="mb-3 block text-sm font-semibold">
                      Kode OTP
                    </label>
                    <InputOTP
                      id="otp"
                      aria-label="Kode OTP"
                      maxLength={6}
                      pattern="[0-9]*"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={otp}
                      onChange={(value) => {
                        setOtp(value.replace(/\D/g, ""));
                        setError("");
                      }}
                      containerClassName="justify-center"
                    >
                      <InputOTPGroup>
                        {Array.from({ length: 6 }, (_, i) => (
                          <InputOTPSlot key={i} index={i} className="h-12 w-10 text-lg sm:w-12" />
                        ))}
                      </InputOTPGroup>
                    </InputOTP>
                  </div>
                  <div className="text-center">
                    <Button
                      type="button"
                      variant="link"
                      disabled={countdown > 0 || busy}
                      onClick={() => void resendOtp()}
                    >
                      {countdown > 0 ? `Kirim ulang (${countdown} dtk)` : "Kirim ulang kode"}
                    </Button>
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  <Field
                    id="nik"
                    label="NIK"
                    inputMode="numeric"
                    placeholder="16 digit NIK"
                    maxLength={16}
                    value={identity.nik}
                    onChange={(e) => setIdentityField("nik", e.target.value.replace(/\D/g, ""))}
                  />
                  <div>
                    <label htmlFor="ktp-file" className="mb-2 block text-sm font-semibold">
                      Foto KTP
                    </label>
                    <input
                      id="ktp-file"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setKtp(file);
                        setKycReady(false);
                        setError(file ? (validatePhoto(file) ?? "") : "");
                        e.target.value = "";
                      }}
                      className="auth-input file:mr-3 file:rounded-md file:border-0 file:bg-beige file:px-3 file:py-2 file:text-sm"
                    />
                    <p className="mt-2 text-xs text-muted-foreground">
                      File gambar · Maksimal 5 MB{ktp ? ` · ${ktp.name}` : ""}
                    </p>
                  </div>
                  <Field
                    id="birthplace"
                    label="Tempat lahir"
                    placeholder="Kota kelahiran"
                    maxLength={100}
                    value={identity.birthplace}
                    onChange={(e) => setIdentityField("birthplace", e.target.value)}
                  />
                  <Field
                    id="birth-date"
                    label="Tanggal lahir"
                    type="date"
                    value={identity.birthDate}
                    onChange={(e) => setIdentityField("birthDate", e.target.value)}
                  />
                  <div>
                    <label htmlFor="occupation" className="mb-2 block text-sm font-semibold">
                      Pekerjaan
                    </label>
                    <select
                      id="occupation"
                      className="auth-input"
                      value={identity.occupation}
                      onChange={(e) => setIdentityField("occupation", e.target.value)}
                    >
                      <option value="">Pilih pekerjaan</option>
                      {["Karyawan Swasta", "PNS", "Mahasiswa/Pelajar", "Lain-lain"].map((value) => (
                        <option key={value}>{value}</option>
                      ))}
                    </select>
                  </div>
                  {kycReady && (
                    <FaceMatch ktp={ktp} onResult={(result) => void handleFaceResult(result)} />
                  )}
                </>
              )}
            </div>
            {error && (
              <p role="alert" className="mt-5 text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="mt-6 flex gap-3">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (step === 3 && kycReady) setKycReady(false);
                    else setStep((n) => n - 1);
                    setError("");
                  }}
                >
                  <ArrowLeft />
                  Kembali
                </Button>
              )}
              {!(step === 3 && kycReady) && (
                <Button
                  type="submit"
                  variant="gold"
                  disabled={busy}
                  className="auth-primary min-w-0 flex-1"
                >
                  {busy ? "Memproses…" : step === 3 ? "Lanjut ke verifikasi wajah" : "Lanjut"}
                  <ArrowRight />
                </Button>
              )}
            </div>
          </form>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Button asChild variant="link" size="sm">
              <Link to="/login">Masuk</Link>
            </Button>
          </p>
        </>
      )}
      <TermsModal
        open={termsOpen}
        onClose={() => setTermsOpen(false)}
        onAccept={() => {
          setConsent(true);
          setError("");
        }}
      />
    </AuthShell>
  );
}
