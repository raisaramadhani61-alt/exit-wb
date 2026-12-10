import { useEffect, useRef, useState } from "react";

const TNC: [string, string][] = [
  [
    "1. Tentang EXIT",
    "EXIT (Early Investment Take Over) adalah platform perantara yang mempertemukan investor yang ingin mengalihkan posisi investasinya dengan calon investor, melalui integrasi dengan platform mitra.",
  ],
  [
    "2. Kelayakan Pengguna",
    "Pengguna harus berusia minimal 17 tahun, memiliki identitas yang sah, dan memberikan data yang benar. Akun yang memakai data palsu dapat ditolak atau ditutup.",
  ],
  [
    "3. Verifikasi Identitas (KYC)",
    "Pengguna wajib mengunggah foto KTP dan melakukan verifikasi wajah. Wajah pada selfie harus sesuai dengan foto pada KTP. Tim EXIT berhak menyetujui atau menolak verifikasi beserta alasannya.",
  ],
  [
    "4. Penawaran dan Take Over",
    "Penjual menentukan harga jual posisi. Posisi dengan kolektibilitas 5 tidak dapat ditawarkan. Take over dinyatakan berhasil setelah platform mitra mengonfirmasi perubahan kepemilikan.",
  ],
  [
    "5. Harga, Negosiasi, dan Penyelesaian",
    "Harga dapat dinegosiasikan antara penjual dan pembeli. Dana diteruskan kepada penjual sesuai mekanisme settlement EXIT setelah konfirmasi mitra.",
  ],
  [
    "6. Risiko Investasi",
    "Investasi mengandung risiko, termasuk gagal bayar dan hilangnya sebagian atau seluruh pokok. Imbal hasil masa lalu tidak menjamin hasil di masa depan. Pengguna bertanggung jawab atas keputusan investasinya.",
  ],
  [
    "7. Keamanan Akun",
    "Pengguna wajib menjaga kerahasiaan kata sandi dan kode OTP, serta segera melapor bila ada akses yang tidak dikenal.",
  ],
  [
    "8. Perubahan Ketentuan",
    "EXIT dapat memperbarui ketentuan ini dan akan memberi tahu pengguna. Dengan terus memakai layanan, pengguna dianggap menyetujui perubahan tersebut.",
  ],
  [
    "9. Penutup",
    "Dengan menyetujui, Anda menyatakan telah membaca, memahami, dan menerima seluruh Syarat dan Ketentuan di atas.",
  ],
];
const PRIV: [string, string][] = [
  [
    "1. Data yang Dikumpulkan",
    "Nama lengkap, email, nomor telepon, NIK, foto KTP, foto verifikasi wajah, tempat dan tanggal lahir, pekerjaan, serta data posisi investasi dari platform mitra.",
  ],
  [
    "2. Tujuan Penggunaan",
    "Verifikasi identitas, pencocokan profil risiko, pemrosesan penawaran dan take over, pencegahan penipuan, serta pemenuhan kewajiban hukum.",
  ],
  [
    "3. Penyimpanan dan Keamanan",
    "Foto KTP dan wajah disimpan di penyimpanan privat dan hanya dapat dibuka oleh petugas EXIT yang berwenang melalui tautan sementara. Data tidak dijual kepada pihak ketiga.",
  ],
  [
    "4. Pembagian Data",
    "Data dibagikan kepada platform mitra hanya sejauh diperlukan untuk memproses take over, atau bila diwajibkan oleh peraturan dan otoritas yang berwenang.",
  ],
  [
    "5. Hak Anda",
    "Anda berhak mengakses, memperbaiki, dan meminta penghapusan data pribadi sesuai peraturan yang berlaku, termasuk hak menarik persetujuan.",
  ],
  [
    "6. Retensi Data",
    "Data disimpan selama akun aktif dan selama diwajibkan oleh peraturan, lalu dihapus atau dianonimkan.",
  ],
  [
    "7. Kontak Privasi",
    "Pertanyaan dan permintaan terkait data pribadi dapat dikirim ke [EMAIL KONTAK PRIVASI].",
  ],
  [
    "8. Persetujuan",
    "Dengan menyetujui, Anda mengizinkan EXIT memproses data pribadi Anda sebagaimana dijelaskan dalam Kebijakan Privasi ini.",
  ],
];

export default function TermsModal({
  open,
  onClose,
  onAccept,
}: {
  open: boolean;
  onClose: () => void;
  onAccept: () => void;
}) {
  const [tab, setTab] = useState<"tnc" | "priv">("tnc");
  const [pct, setPct] = useState({ tnc: 0, priv: 0 });
  const box = useRef<HTMLDivElement>(null);
  const read = { tnc: pct.tnc >= 0.98, priv: pct.priv >= 0.98 };
  const check = (el: HTMLDivElement) => {
    const max = el.scrollHeight - el.clientHeight;
    const p = max <= 4 ? 1 : el.scrollTop / max;
    setPct((s) => (p > s[tab] ? { ...s, [tab]: p } : s));
  };
  useEffect(() => { if (open && box.current) check(box.current); }, [open, tab]); // eslint-disable-line
  if (!open) return null;
  const items = tab === "tnc" ? TNC : PRIV;
  const both = read.tnc && read.priv;
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#071a36]/70 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#EADFC8] bg-white shadow-[0_30px_80px_rgba(7,26,54,.45)]">
        <div className="flex gap-2 border-b border-[#EADFC8] bg-[#FAF6EE] p-3">
          {(["tnc", "priv"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === t ? "bg-[#F3E6D0] text-[#A8802F] shadow" : "text-[#5B6780] hover:bg-white"}`}
            >
              {t === "tnc" ? "Syarat dan Ketentuan" : "Kebijakan Privasi"} {read[t] ? "✓" : ""}
            </button>
          ))}
        </div>
        <div className="h-1.5 bg-[#EADFC8]">
          <div
            className="h-full bg-[#C9A24D] transition-all"
            style={{ width: `${Math.round(pct[tab] * 100)}%` }}
          />
        </div>
        <div
          key={tab}
          ref={box}
          onScroll={(e) => check(e.currentTarget)}
          className="h-[50vh] space-y-4 overflow-y-auto p-6 text-sm leading-relaxed text-[#0B1B33]"
        >
          {items.map(([h, p]) => (
            <div key={h}>
              <h3 className="mb-1 font-semibold">{h}</h3>
              <p className="text-[#5B6780]">{p}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EADFC8] p-4">
          <p className="text-xs text-[#5B6780]">
            {both
              ? "Kedua dokumen sudah dibaca."
              : "Gulir sampai akhir pada kedua tab untuk melanjutkan."}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#EADFC8] px-4 py-2 text-sm"
            >
              Tutup
            </button>
            <button
              type="button"
              disabled={!both}
              onClick={() => {
                onAccept();
                onClose();
              }}
              className="rounded-xl bg-gradient-to-br from-[#E6C878] to-[#A98031] px-4 py-2 text-sm font-semibold text-[#2a1d04] transition enabled:hover:-translate-y-0.5 enabled:hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
            >
              Saya telah membaca dan menyetujui
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
