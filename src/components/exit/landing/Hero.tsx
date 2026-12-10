import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";

const d = (v: string) => ({ "--d": v }) as CSSProperties;

export function Hero() {
  return (
    <section id="informasi-dasar" className="dk">
      <div className="bg">
        <div className="glow" />
        <div className="grid3d" />
        <svg className="curve" viewBox="0 0 1200 340" preserveAspectRatio="none">
          <path
            d="M0 250 C300 60 600 330 900 150 S1150 120 1200 100"
            fill="none"
            stroke="#c9a24d"
            strokeWidth="1.6"
          />
        </svg>
        <div id="pts" />
      </div>
      <div className="wrap hero">
        <div>
          <span className="badge rv">EXIT, Early Investment Take Over</span>
          <h1 className="rv" style={d(".1s")}>
            Wujudkan Likuiditas Investasi yang <span className="shim">Lebih Fleksibel</span>
          </h1>
          <p className="rv" style={d(".2s")}>
            EXIT mempertemukan investor yang ingin mengalihkan posisi investasinya dengan calon
            investor yang mencari peluang baru, melalui mekanisme take over yang terintegrasi dengan
            platform mitra.
          </p>
          <div className="tag rv" style={d(".3s")}>
            Your Investment, Your Exit.
          </div>
          <div className="hb rv" style={d(".4s")}>
            <Link className="btn g" to="/login">
              Daftar sekarang <i>→</i>
            </Link>
            <Link className="btn o" to="/login">
              Masuk
            </Link>
          </div>
        </div>
        <div className="glass rv" style={d(".3s")}>
          <h3>Ringkasan Ekosistem EXIT</h3>
          <div className="row">
            <span>Instrumen tersedia</span>
            <b>P2P Lending dan SCF</b>
          </div>
          <div className="row">
            <span>Mekanisme utama</span>
            <b>Take over posisi</b>
          </div>
          <div className="row">
            <span>Tata kelola proses</span>
            <b style={{ color: "var(--gold2)" }}>Terstruktur dan terpantau</b>
          </div>
          <div className="row">
            <span>Verifikasi posisi</span>
            <b>Oleh EXIT dan mitra</b>
          </div>
        </div>
      </div>
    </section>
  );
}
export { d };
