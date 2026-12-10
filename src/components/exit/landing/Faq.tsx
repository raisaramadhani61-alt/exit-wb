import { useState } from "react";

const QA = [
  [
    "Apa itu take over posisi investasi?",
    "Take over adalah pengalihan posisi investasi Anda kepada investor lain sebelum jatuh tempo, sehingga dana tidak harus menunggu sampai tenor selesai.",
  ],
  [
    "Instrumen apa saja yang tersedia?",
    "Saat ini tersedia P2P Lending dan Securities Crowdfunding (SCF) dari platform mitra EXIT.",
  ],
  [
    "Posisi seperti apa yang boleh dijual?",
    "Posisi harus lolos verifikasi EXIT. Posisi dengan kolektibilitas 5 tidak dapat disetujui.",
  ],
  [
    "Bagaimana harga ditentukan?",
    "Penjual menentukan harga jual dan melihat estimasi nilai posisi investasinya.",
  ],
  [
    "Kapan dana saya diterima?",
    "Setelah platform mitra mengonfirmasi perubahan kepemilikan dan proses transaksi selesai.",
  ],
  [
    "Apakah data saya aman?",
    "Data identitas dipakai untuk verifikasi dan proses transaksi sesuai kebijakan privasi EXIT.",
  ],
];

export function Faq() {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
  return (
    <section id="faq">
      <div className="bg">
        <div className="dots" />
        <div className="blob" style={{ width: 340, height: 340, right: -80, top: "10%" }} />
        <div
          className="blob"
          style={{ width: 260, height: 260, left: "10%", bottom: -60, animationDelay: "-8s" }}
        />
      </div>
      <div className="wrap">
        <h2 className="rv">Pertanyaan yang sering diajukan</h2>
        <div className="faq">
          {QA.map(([q, a], i) => (
            <div key={q} className={`q${open.has(i) ? " open" : ""}`}>
              <button aria-expanded={open.has(i)} onClick={() => toggle(i)}>
                {q}
                <svg viewBox="0 0 24 24">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              <div className="ans">
                <div>
                  <p>{a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
