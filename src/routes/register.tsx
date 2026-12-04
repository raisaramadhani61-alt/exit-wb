import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Mail, Smartphone } from "lucide-react";
import { AuthShell } from "@/components/exit/auth/AuthShell";
import { Field, PasswordField } from "@/components/exit/auth/AuthFields";
import { TermsDialog } from "@/components/exit/auth/TermsDialog";
import { IdentityPhotos } from "@/components/exit/auth/IdentityPhotos";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { accountSchema, identitySchema, otpSchema, OTP_RESEND_SECONDS } from "@/lib/exit/auth-validation";
import { completeRegistration, getState, updateProfile } from "@/lib/exit/store";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [
    { title: "Daftar Akun — EXIT" },
    { name: "description", content: "Daftar akun prototipe EXIT dalam tiga tahap: data akun, OTP demo, dan identitas." },
    { property: "og:title", content: "Daftar Akun — EXIT" },
    { property: "og:description", content: "Pendaftaran tiga tahap untuk memulai perjalanan investasi di prototipe EXIT." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }), component: Register,
});

function Register() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [account, setAccount] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [identity, setIdentity] = useState({ nik: "", birthplace: "", birthDate: "", occupation: "", ktp: "", selfie: "" });
  const [consent, setConsent] = useState(false);
  const [read, setRead] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [termsTab, setTermsTab] = useState<"terms" | "privacy">("terms");
  const [method, setMethod] = useState<"email" | "phone">("email");
  const [otp, setOtp] = useState("");
  const [countdown, setCountdown] = useState(OTP_RESEND_SECONDS);
  const [resends, setResends] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => {
    if (step !== 2 || countdown <= 0) return;
    const timer = window.setTimeout(() => setCountdown((n) => Math.max(0, n - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [step, countdown]);
  function setAccountField(field: keyof typeof account, value: string) { setAccount((v) => ({ ...v, [field]: value })); setError(""); }
  function setIdentityField(field: keyof typeof identity, value: string) { setIdentity((v) => ({ ...v, [field]: value })); setError(""); }
  function next(e: React.FormEvent) {
    e.preventDefault(); setError("");
    if (step === 1) {
      const result = accountSchema.safeParse({ ...account, consent });
      if (!result.success) { setError(result.error.issues[0]?.message ?? "Periksa data akun Anda."); return; }
      setCountdown(OTP_RESEND_SECONDS); setStep(2);
    } else if (step === 2) {
      const result = otpSchema.safeParse(otp);
      if (!result.success) { setError("Masukkan 6 digit kode OTP."); return; }
      setStep(3);
    } else if (step === 3) {
      const result = identitySchema.safeParse(identity);
      if (!result.success) { setError(result.error.issues[0]?.message ?? "Lengkapi identitas Anda."); return; }
      // Keep the existing prototype registration action and transaction model intact.
      completeRegistration({ name: account.name.trim(), email: account.email.trim(), phone: account.phone.trim(), nationality: "WNI", idType: "KTP", idNumber: identity.nik, bank: getState().user.bank });
      updateProfile({ birthDate: identity.birthDate, occupation: identity.occupation });
      setIdentity((v) => ({ ...v, ktp: "", selfie: "" }));
      setAccount((v) => ({ ...v, password: "", confirm: "" }));
      setStep(4);
    }
  }
  function showTerms(tab: "terms" | "privacy") { setTermsTab(tab); setTermsOpen(true); }
  const titles = ["Buat akun EXIT", "Verifikasi kontak", "Lengkapi identitas"];
  return <AuthShell>
    {step === 4 ? <div className="auth-stage space-y-5 py-5 text-center"><CheckCircle2 className="mx-auto size-14 text-success" /><h1 className="text-2xl font-bold">Pendaftaran berhasil</h1><p className="text-sm leading-6 text-muted-foreground">Selamat datang, {account.name}. Profil demo Anda siap digunakan.</p><p className="text-xs text-muted-foreground">Identitas belum diverifikasi resmi.</p><Button variant="gold" size="lg" className="auth-primary w-full" onClick={() => void navigate({ to: "/overview" })}>Masuk ke dashboard <ArrowRight /></Button></div> : <>
      <ol className="auth-step" aria-label="Tahap pendaftaran">{["Data akun", "OTP", "Identitas"].map((label, i) => <li key={label} className="auth-step-item" data-active={step >= i + 1} aria-current={step === i + 1 ? "step" : undefined}><span>{step > i + 1 ? <Check className="size-4" /> : i + 1}</span>{label}</li>)}</ol>
      <div className="mb-6"><h1 className="text-2xl font-bold">{titles[step - 1]}</h1><p className="mt-2 text-sm leading-6 text-muted-foreground">{step === 1 ? "Mulai perjalanan investasi Anda bersama EXIT." : step === 2 ? "Pilih metode verifikasi kontak Anda." : "Lengkapi data dan pratinjau identitas Anda."}</p></div>
      <form onSubmit={next} noValidate>
        <div key={step} className="auth-stage space-y-5">
          {step === 1 && <>
            <Field id="full-name" label="Nama lengkap" autoComplete="name" placeholder="Nama sesuai identitas" value={account.name} maxLength={100} onChange={(e) => setAccountField("name", e.target.value)} />
            <Field id="register-email" label="Email" type="email" autoComplete="email" placeholder="nama@email.com" value={account.email} maxLength={255} onChange={(e) => setAccountField("email", e.target.value)} />
            <Field id="phone" label="No. telepon" type="tel" autoComplete="tel" placeholder="081234567890" value={account.phone} maxLength={16} onChange={(e) => setAccountField("phone", e.target.value)} />
            <PasswordField id="register-password" autoComplete="new-password" placeholder="Minimal 8 karakter" value={account.password} onChange={(e) => setAccountField("password", e.target.value)} />
            <PasswordField id="confirm-password" label="Konfirmasi kata sandi" autoComplete="new-password" placeholder="Ulangi kata sandi" value={account.confirm} onChange={(e) => setAccountField("confirm", e.target.value)} />
            <div className="flex items-start gap-2"><input id="consent" type="checkbox" aria-label="Setujui syarat dan kebijakan privasi" disabled={!read} checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-2 size-4 shrink-0 accent-gold" /><div className="text-xs leading-6 text-muted-foreground">Saya menyetujui <Button type="button" variant="link" className="h-auto whitespace-normal p-0 text-xs" onClick={() => showTerms("terms")}>Syarat dan Ketentuan</Button> dan <Button type="button" variant="link" className="h-auto whitespace-normal p-0 text-xs" onClick={() => showTerms("privacy")}>Kebijakan Privasi</Button>.</div></div>
          </>}
          {step === 2 && <>
            <div role="radiogroup" aria-label="Metode OTP" className="grid grid-cols-2 gap-3">{(["email", "phone"] as const).map((value) => <Button type="button" key={value} role="radio" aria-checked={method === value} variant={method === value ? "goldSoft" : "outline"} onClick={() => { setMethod(value); setOtp(""); setCountdown(OTP_RESEND_SECONDS); setError(""); }}>{value === "email" ? <Mail /> : <Smartphone />}{value === "email" ? "Email" : "No. telepon"}</Button>)}</div>
            <p className="break-all text-sm text-muted-foreground">Kontak: <strong className="text-navy">{method === "email" ? account.email : account.phone}</strong></p>
            <div className="rounded-md border border-gold/30 bg-beige p-4 text-sm leading-6 text-gold-dark">Mode demo · Kode <strong>123456</strong><br /><span className="text-xs">Kode apa pun berisi 6 digit diterima. Tidak ada email atau SMS yang dikirim.</span></div>
            <div><label htmlFor="otp" className="mb-3 block text-sm font-semibold">Kode OTP</label><InputOTP id="otp" aria-label="Kode OTP" maxLength={6} pattern="[0-9]*" inputMode="numeric" autoComplete="one-time-code" value={otp} onChange={(value) => { setOtp(value.replace(/\D/g, "")); setError(""); }} containerClassName="justify-center"><InputOTPGroup>{Array.from({ length: 6 }, (_, i) => <InputOTPSlot key={i} index={i} className="h-12 w-10 text-lg sm:w-12" />)}</InputOTPGroup></InputOTP></div>
            <div className="text-center"><Button type="button" variant="link" disabled={countdown > 0} onClick={() => { setCountdown(OTP_RESEND_SECONDS); setOtp(""); setResends((n) => n + 1); }}>{countdown > 0 ? `Kirim ulang (${countdown} dtk)` : "Kirim ulang kode"}</Button>{resends > 0 && <p role="status" className="text-xs text-muted-foreground">Kode demo siap digunakan kembali.</p>}</div>
          </>}
          {step === 3 && <>
            <Field id="nik" label="NIK" inputMode="numeric" placeholder="16 digit NIK" maxLength={16} value={identity.nik} onChange={(e) => setIdentityField("nik", e.target.value.replace(/\D/g, ""))} />
            <IdentityPhotos ktp={identity.ktp} selfie={identity.selfie} onKtp={(v) => setIdentityField("ktp", v)} onSelfie={(v) => setIdentityField("selfie", v)} />
            <Field id="birthplace" label="Tempat lahir" placeholder="Kota kelahiran" maxLength={100} value={identity.birthplace} onChange={(e) => setIdentityField("birthplace", e.target.value)} />
            <Field id="birth-date" label="Tanggal lahir" type="date" value={identity.birthDate} onChange={(e) => setIdentityField("birthDate", e.target.value)} />
            <div><label htmlFor="occupation" className="mb-2 block text-sm font-semibold">Pekerjaan</label><select id="occupation" className="auth-input" value={identity.occupation} onChange={(e) => setIdentityField("occupation", e.target.value)}><option value="">Pilih pekerjaan</option>{["Karyawan Swasta", "PNS", "Mahasiswa/Pelajar", "Lain-lain"].map((value) => <option key={value}>{value}</option>)}</select></div>
          </>}
        </div>
        {error && <p role="alert" className="mt-5 text-sm text-destructive">{error}</p>}
        <div className="mt-6 flex gap-3">{step > 1 && <Button type="button" variant="outline" onClick={() => { setStep((n) => n - 1); setError(""); }}><ArrowLeft />Kembali</Button>}<Button type="submit" variant="gold" className="auth-primary min-w-0 flex-1">{step === 3 ? "Selesaikan pendaftaran" : "Lanjut"}<ArrowRight /></Button></div>
      </form>
      <p className="mt-5 text-center text-sm text-muted-foreground">Sudah punya akun? <Button asChild variant="link" size="sm"><Link to="/login">Masuk</Link></Button></p>
    </>}
    <TermsDialog open={termsOpen} initialTab={termsTab} onOpenChange={setTermsOpen} onAccept={() => { setRead(true); setConsent(true); setError(""); }} />
  </AuthShell>;
}