import type { ReactNode } from "react";
import { d } from "./Hero";

const F: Array<[ReactNode, string, string]> = [
  [
    <>
      <path d="M3 9l9-6 9 6v11H3z" />
      <path d="M9 20v-7h6v7" />
    </>,
    "Marketplace posisi",
    "Cari posisi investasi SCF dan P2P Lending, lalu filter sesuai profil risiko.",
  ],
  [
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M21 12h-2" />
    </>,
    "Investor Matching",
    "Persentase kecocokan antara instrumen dan profil risiko Anda, lengkap dengan detailnya.",
  ],
  [
    <>
      <path d="M4 5h16v11H9l-5 4z" />
      <path d="M8 9h8M8 12h5" />
    </>,
    "Negosiasi harga",
    "Ajukan penawaran, kirim counter-offer, dan sepakati harga langsung di platform.",
  ],
  [
    <>
      <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      <path d="M8.5 12l2.5 2.5L16 9.5" />
    </>,
    "Verifikasi oleh EXIT",
    "Kepemilikan, nilai, tenor, dan status pembayaran dicocokkan dengan data mitra.",
  ],
  [
    <path d="M4 19V9M10 19V5M16 19v-7M22 19H2" />,
    "Portofolio",
    "Pantau komposisi, performa, dan sisa pokok aktif Anda dalam satu tampilan.",
  ],
  [
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>,
    "Activity History",
    "Riwayat transaksi, penawaran, request, negosiasi, dan status take over.",
  ],
];

export function Fitur() {
  return (
    <section id="fitur" className="dk">
      <div className="bg">
        <div className="mesh" style={{ left: -120, top: -100 }} />
        <div className="sh c" style={{ width: 260, height: 260, right: "6%", top: 80 }} />
        <div className="sh h" style={{ width: 180, height: 180, left: "4%", bottom: 60 }} />
        <div className="sh c" style={{ width: 120, height: 120, right: "22%", bottom: 40 }} />
      </div>
      <div className="wrap">
        <h2 className="rv">Semua yang Anda butuhkan untuk keluar lebih awal</h2>
        <div className="fg">
          {F.map(([ic, t, p], i) => (
            <div key={t} className="card fc rv" style={i ? d(`.${i}s`) : undefined}>
              <div className="ic">
                <svg viewBox="0 0 24 24">{ic}</svg>
              </div>
              <h3>{t}</h3>
              <p className="muted">{p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
