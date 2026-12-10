import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

const sections = {
  terms: [
    [
      "Penggunaan platform",
      "EXIT adalah prototipe pasar sekunder investasi. Pengguna wajib memberikan informasi yang benar dan menjaga kerahasiaan akses akun. Jangan gunakan data identitas asli atau kata sandi yang dipakai di layanan lain dalam prototipe ini.",
    ],
    [
      "Risiko investasi",
      "P2P Lending dan Securities Crowdfunding memiliki risiko gagal bayar, kehilangan modal, perubahan nilai, dan keterbatasan likuiditas. Imbal hasil tidak dijamin. Informasi dan rekomendasi AI bukan nasihat keuangan personal; pengguna bertanggung jawab atas keputusan investasinya.",
    ],
    [
      "Ketentuan take over",
      "Pengalihan posisi bergantung pada kelayakan, pemeriksaan dokumen, kesepakatan harga, dan persetujuan pihak terkait. Penawaran bukan jaminan transaksi selesai. Dalam prototipe ini pembayaran, escrow, dan respons pihak lain disimulasikan; tidak ada dana sungguhan yang dipindahkan.",
    ],
    [
      "Tanggung jawab pengguna",
      "Dilarang memalsukan identitas, menyalahgunakan informasi, atau mengganggu layanan. Periksa rincian posisi dan risiko sebelum menyetujui transaksi. Foto kamera pada halaman ini hanya menjadi pratinjau, bukan pemeriksaan identitas resmi.",
    ],
    [
      "Perubahan dan kontak",
      "Ketentuan ini merupakan draf untuk prototipe dan dapat diperbarui sebelum layanan resmi tersedia. Pertanyaan privasi dapat diajukan melalui [EMAIL KONTAK PRIVASI].",
    ],
  ],
  privacy: [
    [
      "Data yang dikumpulkan",
      "Form meminta nama, email, nomor telepon, NIK, tempat dan tanggal lahir, pekerjaan, serta pratinjau KTP dan wajah. Isi dengan data contoh. Kata sandi form tidak disimpan oleh alur auth prototipe yang ada.",
    ],
    [
      "Tujuan penggunaan",
      "Data digunakan untuk demonstrasi pendaftaran, tampilan profil, dan alur investasi. Kode OTP tidak dikirim melalui email atau SMS. Foto wajah ditandai selesai setelah pengambilan gambar, tanpa pencocokan biometrik atau verifikasi resmi.",
    ],
    [
      "Penyimpanan dan keamanan",
      "Profil prototipe tersimpan di browser perangkat ini melalui penyimpanan aplikasi yang sudah ada. Foto KTP dan selfie hanya berada di memori halaman dan tidak disimpan permanen. Kamera dimatikan setelah pengambilan foto atau saat pengguna meninggalkan form.",
    ],
    [
      "Hak pengguna",
      "Anda dapat mengubah profil melalui pengaturan yang tersedia atau menghapus data browser untuk menghilangkan data lokal. Hindari perangkat bersama. Penyimpanan lokal bukan pengganti sistem keamanan untuk layanan keuangan sungguhan.",
    ],
    [
      "Kontak dan pembaruan",
      "Untuk pertanyaan mengenai pengumpulan, penggunaan, akses, atau penghapusan data: [EMAIL KONTAK PRIVASI]. Alamat ini masih placeholder dan belum merupakan kanal kontak aktif. Kebijakan ini akan diperbarui untuk layanan resmi.",
    ],
  ],
} as const;

export function TermsDialog({
  open,
  initialTab,
  onOpenChange,
  onAccept,
}: {
  open: boolean;
  initialTab: "terms" | "privacy";
  onOpenChange: (open: boolean) => void;
  onAccept: () => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [progress, setProgress] = useState({ terms: 0, privacy: 0 });
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);
  function measure() {
    const el = scroll.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    const percent = max <= 1 ? 100 : Math.min(100, Math.round(((el.scrollTop + 2) / max) * 100));
    setProgress((v) => ({ ...v, [tab]: Math.max(v[tab], percent) }));
  }
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      if (scroll.current) scroll.current.scrollTop = 0;
      measure();
    });
    return () => cancelAnimationFrame(frame);
  }, [tab, open]);
  const total = Math.round((progress.terms + progress.privacy) / 2);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] w-[calc(100%-2rem)] max-w-lg overflow-hidden">
        <DialogTitle>Ketentuan & Privasi EXIT</DialogTitle>
        <DialogDescription>Baca kedua dokumen sampai akhir sebelum menyetujui.</DialogDescription>
        <div role="tablist" aria-label="Dokumen persetujuan" className="grid grid-cols-2 gap-2">
          <Button
            role="tab"
            aria-selected={tab === "terms"}
            variant={tab === "terms" ? "goldSoft" : "outline"}
            onClick={() => setTab("terms")}
            className="whitespace-normal text-xs"
          >
            Syarat dan Ketentuan
          </Button>
          <Button
            role="tab"
            aria-selected={tab === "privacy"}
            variant={tab === "privacy" ? "goldSoft" : "outline"}
            onClick={() => setTab("privacy")}
            className="whitespace-normal text-xs"
          >
            Kebijakan Privasi
          </Button>
        </div>
        <div
          ref={scroll}
          tabIndex={0}
          role="tabpanel"
          aria-label={tab === "terms" ? "Isi syarat dan ketentuan" : "Isi kebijakan privasi"}
          onScroll={measure}
          className="h-[min(42svh,340px)] overflow-y-auto rounded-md border bg-card p-5"
        >
          {sections[tab].map(([title, text], i) => (
            <section key={title} className="mb-6 last:mb-0">
              <h3 className="mb-2 text-sm font-bold">
                {i + 1}. {title}
              </h3>
              <p className="text-sm leading-7 text-muted-foreground">{text}</p>
            </section>
          ))}
        </div>
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground">
            Progres baca: {total}% · Ketentuan {progress.terms}% / Privasi {progress.privacy}%
          </p>
          <progress
            value={total}
            max={100}
            aria-label="Progres baca"
            className="h-1.5 w-full accent-gold"
          />
        </div>
        <Button
          variant="gold"
          disabled={total < 100}
          onClick={() => {
            onAccept();
            onOpenChange(false);
          }}
        >
          Saya telah membaca
        </Button>
      </DialogContent>
    </Dialog>
  );
}
