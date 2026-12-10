import type { CSSProperties, ReactNode } from "react";
import { d } from "./Hero";

const ITEMS: Array<[string, string, ReactNode, string, CSSProperties?]> = [
  [
    "p1",
    "Data yang dikumpulkan",
    <>
      <ellipse cx="12" cy="6" rx="8" ry="3" />
      <path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6" />
    </>,
    "Nama, email, nomor telepon, NIK, foto KTP, verifikasi wajah, dan data posisi investasi dari platform mitra.",
  ],
  [
    "p2",
    "Tujuan penggunaan",
    <>
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
    </>,
    "Verifikasi identitas, pencocokan profil risiko, pemrosesan take over, dan pemenuhan kewajiban hukum.",
    d(".1s"),
  ],
  [
    "p3",
    "Keamanan data",
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 018 0v4" />
    </>,
    "Data disimpan terenkripsi dan hanya dapat diakses oleh pihak yang berwenang untuk proses transaksi.",
  ],
  [
    "p4",
    "Hak Anda",
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </>,
    "Anda berhak mengakses, memperbaiki, dan meminta penghapusan data pribadi sesuai ketentuan yang berlaku.",
    d(".1s"),
  ],
  [
    "p5",
    "Kontak privasi",
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </>,
    "Pertanyaan dan permintaan terkait data pribadi dapat dikirim ke [EMAIL KONTAK PRIVASI].",
    { gridColumn: "1/-1" },
  ],
];

export function KebijakanPrivasi() {
  return (
    <section id="kebijakan-privasi">
      <div className="bg">
        <div className="beam" style={{ left: "12%" }} />
        <div className="beam" style={{ left: "78%", animationDelay: "-3.5s" }} />
        <svg className="shield" viewBox="0 0 100 120">
          <path d="M50 4l42 14v32c0 30-18 52-42 66C26 102 8 80 8 50V18z" />
          <rect x="34" y="52" width="32" height="26" rx="4" />
          <path d="M40 52v-8a10 10 0 0120 0v8" />
        </svg>
      </div>
      <div className="wrap">
        <h2 className="rv">Kebijakan Privasi</h2>
        <p className="lead muted rv">
          Kami menjelaskan data apa yang kami kumpulkan dan untuk apa. Terakhir diperbarui: [TANGGAL
          PEMBARUAN].
        </p>
        <div className="pv">
          <div className="toc" id="toc">
            {ITEMS.map(([id, t], i) => (
              <a key={id} href={`#${id}`} className={i ? undefined : "on"}>
                {t}
              </a>
            ))}
          </div>
          <div>
            <div className="com rv">
              <span>Data terenkripsi</span>
              <span>Tidak dijual ke pihak ketiga</span>
              <span>Anda bisa mengakses dan menghapus data</span>
            </div>
            <div className="pg">
              {ITEMS.map(([id, t, ic, p, st]) => (
                <div key={id} className="card pc rv" id={id} style={st}>
                  <svg viewBox="0 0 24 24">{ic}</svg>
                  <h3>{t}</h3>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
