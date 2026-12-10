import { d } from "./Hero";

const STEPS = [
  ["Daftar dan verifikasi", "Buat akun, selesaikan OTP, KYC, dan verifikasi rekening."],
  [
    "Hubungkan platform mitra",
    "Sambungkan akun investasi Anda lewat integrasi resmi, lalu EXIT memverifikasi kepemilikan posisi.",
  ],
  [
    "Tawarkan atau cari posisi",
    "Jual posisi Anda di Marketplace, atau jelajahi posisi yang cocok dengan profil risiko Anda.",
  ],
  [
    "Negosiasi dan take over",
    "Sepakati harga, mitra mengonfirmasi pengalihan, dan dana diteruskan ke penjual.",
  ],
];

export function CaraKerja() {
  return (
    <section id="cara-kerja">
      <div className="bg">
        <div
          className="blob"
          style={{ width: 380, height: 380, left: -100, top: "20%", opacity: 0.5 }}
        />
      </div>
      <div className="wrap">
        <h2 className="rv">Empat langkah sampai posisi berpindah</h2>
        <p className="lead muted rv">
          Dari daftar sampai dana diterima, setiap tahap dicek dan bisa Anda pantau.
        </p>
        <div className="steps">
          <div className="flow rv" />
          {STEPS.map(([t, p], i) => (
            <div key={t} className="card rv" style={d(`.${i + 1}s`)}>
              <div className="num">{i + 1}</div>
              <h3>{t}</h3>
              <p>{p}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
