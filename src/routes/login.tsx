import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/exit/Logo";
import { Button } from "@/components/ui/button";
import tower from "@/assets/login-tower.jpg";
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
  const [id, setId] = useState("wiji.sejati@email.com");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const okId = /^\S+@\S+\.\S+$/.test(id) || /^\+?\d[\d\s-]{8,}$/.test(id);
    if (!okId) return setErr("Masukkan email atau nomor handphone yang valid.");
    if (pw.length < 8) return setErr("Password minimal 8 karakter.");
    login(id.trim(), remember);
    navigate({ to: "/overview" });
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <img src={tower} alt="" width={1024} height={1536} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-navy/70" />
        <div className="relative flex h-full flex-col justify-end p-12 text-on-navy">
          <Logo tone="light" className="w-64" />
          <p className="mt-6 max-w-md text-lg text-on-navy/85">
            Platform pasar sekunder untuk take-over posisi investasi P2P Lending dan SCF secara aman dan transparan.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-md space-y-5">
          <Logo tone="dark" className="w-44 lg:hidden" />
          <div>
            <h1 className="text-3xl font-extrabold text-navy">Masuk ke Akun EXIT</h1>
            <p className="mt-1 text-foreground/75">Kelola investasi dan take-over posisi Anda dengan aman dan mudah.</p>
          </div>
          <div>
            <label htmlFor="id" className="text-sm font-bold text-navy">Email atau Nomor Handphone</label>
            <input id="id" value={id} onChange={(e) => setId(e.target.value)} className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm outline-none focus:border-gold/70" />
          </div>
          <div>
            <label htmlFor="pw" className="text-sm font-bold text-navy">Password</label>
            <div className="mt-1.5 flex h-11 items-center rounded-lg border bg-card px-3 focus-within:border-gold/70">
              <input id="pw" type={show ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Minimal 8 karakter" className="h-full flex-1 bg-transparent text-sm outline-none" />
              <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Sembunyikan password" : "Tampilkan password"} className="text-muted-foreground">
                {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground/80">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-4 accent-gold" /> Ingat saya
          </label>
          {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
          <Button type="submit" variant="gold" size="lg" className="w-full">Masuk</Button>
          <p className="text-center text-xs text-muted-foreground">Prototipe — login disimulasikan di perangkat ini.</p>
        </form>
      </div>
    </div>
  );
}
