import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Mail } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { AuthShell } from "@/components/exit/auth/AuthShell";
import { Field, PasswordField } from "@/components/exit/auth/AuthFields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { login } from "@/lib/exit/store";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Masuk — EXIT" },
      { name: "description", content: "Masuk ke akun investor EXIT untuk mengelola posisi investasi Anda." },
      { property: "og:title", content: "Masuk — EXIT" },
      { property: "og:description", content: "Masuk ke akun investor EXIT untuk mengelola posisi investasi Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [id, setId] = useState("");
  const [pw, setPw] = useState("");
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [forgot, setForgot] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!z.string().trim().email().max(255).safeParse(id).success) return setErr("Masukkan email yang valid.");
    if (pw.length < 8 || pw.length > 128) return setErr("Kata sandi harus berisi 8–128 karakter.");
    login(id.trim(), remember);
    navigate({ to: "/overview" });
  };

  return (
    <AuthShell>
      <form onSubmit={submit} noValidate className="auth-stage space-y-6">
        <div><p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gold-dark">Selamat datang kembali</p><h1 className="text-2xl font-bold text-navy">Masuk ke Akun EXIT</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Lanjutkan perjalanan investasi Anda.</p></div>
        <Field label="Email" id="email" type="email" autoComplete="email" maxLength={255} placeholder="nama@email.com" value={id} onChange={(e) => { setId(e.target.value); setErr(null); }} required />
        <PasswordField id="password" autoComplete="current-password" placeholder="Masukkan kata sandi" value={pw} onChange={(e) => { setPw(e.target.value); setErr(null); }} required />
        <div className="flex flex-wrap items-center justify-between gap-2"><label className="flex items-center gap-2 text-xs text-foreground"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-gold" />Ingat saya</label><Button type="button" variant="link" size="sm" onClick={() => setForgot(true)}>Lupa kata sandi?</Button></div>
        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
        <Button type="submit" variant="gold" size="lg" className="auth-primary w-full">Masuk <ArrowRight /></Button>
        <p className="text-center text-sm text-muted-foreground">Belum punya akun? <Button asChild variant="link" size="sm"><Link to="/register">Daftar</Link></Button></p>
        <p className="border-t pt-4 text-center text-xs leading-5 text-muted-foreground">Login disimulasikan; kata sandi belum diperiksa oleh layanan akun.</p>
      </form>
      <Dialog open={forgot} onOpenChange={setForgot}><DialogContent className="w-[calc(100%-2rem)]"><DialogTitle className="flex items-center gap-2"><Mail className="size-5 text-gold" />Lupa kata sandi</DialogTitle><DialogDescription>Prototipe ini belum memiliki layanan pemulihan kata sandi. Tidak ada email pemulihan yang dikirim. Login demo menerima email valid dan kata sandi minimal 8 karakter; jangan gunakan kata sandi asli.</DialogDescription><Button variant="gold" onClick={() => setForgot(false)}>Kembali ke login</Button></DialogContent></Dialog>
    </AuthShell>
  );
}
