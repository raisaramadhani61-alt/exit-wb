import { d } from "./Hero";

const TEAM = ["Raisa", "Nazwa", "Wiji", "Rafi", "Fikri"];

export function AboutUs() {
  return (
    <section id="about-us" className="dk">
      <div className="bg">
        <div
          className="blob"
          style={{ width: 300, height: 300, left: -60, top: 0, opacity: 0.4 }}
        />
        <div id="pts2" />
        <svg className="wave" viewBox="0 0 1440 140" preserveAspectRatio="none">
          <path
            d="M0 70 Q180 10 360 70 T720 70 T1080 70 T1440 70 V140 H0z"
            fill="rgba(201,162,77,.18)"
            stroke="#c9a24d"
            strokeWidth="1.5"
          />
        </svg>
      </div>
      <div className="wrap">
        <h2 className="rv">Likuiditas yang adil untuk investor</h2>
        <p className="lead muted rv">
          Banyak investor terkunci pada posisi yang belum jatuh tempo. EXIT hadir agar mereka punya
          jalan keluar yang terstruktur, dan investor lain punya peluang masuk yang jelas.
        </p>
        <div className="ab">
          <div className="glass rv">
            <h3>Visi</h3>
            <p className="muted">
              Menjadi platform take over investasi terpercaya yang membuat likuiditas dapat diakses
              semua investor di Indonesia.
            </p>
          </div>
          <div className="glass rv" style={d(".1s")}>
            <h3>Misi</h3>
            <p className="muted">
              Menghubungkan penjual dan pembeli posisi dengan proses yang transparan, terverifikasi,
              dan terpantau bersama platform mitra.
            </p>
          </div>
        </div>
        <div className="team">
          {TEAM.map((n, i) => (
            <div
              key={n}
              className="glass tm rv"
              style={i ? d(`.${i * 9 < 10 ? "0" : ""}${i * 9}s`) : undefined}
            >
              <div className="av">{n.slice(0, 2).toUpperCase()}</div>
              <b>{n}</b>
              <br />
              <small>Tim EXIT</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
