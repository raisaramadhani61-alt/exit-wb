import { createFileRoute } from "@tanstack/react-router";
import { PublicIntro, PublicShell } from "@/components/exit/PublicShell";
import { publicHead } from "@/components/exit/public-content";

export const Route = createFileRoute("/kebijakan-privasi")({
  head: () => publicHead("Kebijakan Privasi", "Bagaimana prototipe EXIT memperlakukan data Anda."),
  component: Privacy,
});

const SECTIONS = [
  {
    title: "1. Data yang kami kumpulkan",
    text: "Prototipe EXIT hanya memproses data contoh yang Anda masukkan, seperti nama, email, preferensi investasi, dan aktivitas transaksi simulasi.",
  },
  {
    title: "2. Penyimpanan data",
    text: "Informasi akun dan aktivitas disimpan di browser perangkat Anda (local storage) dan tidak dikirim ke server EXIT. Menghapus data browser akan menghapus data tersebut.",
  },
  {
    title: "3. Fitur rekomendasi AI",
    text: "Tujuan investasi yang Anda tulis pada fitur rekomendasi AI dikirim ke layanan model untuk diproses. Jangan sertakan data identitas, rekening, atau informasi sensitif.",
  },
  {
    title: "4. Penggunaan data",
    text: "Data digunakan semata untuk menampilkan pengalaman prototipe, seperti pencocokan profil dan rekomendasi penawaran. Data tidak dijual atau dibagikan untuk pemasaran.",
  },
  {
    title: "5. Hak Anda",
    text: "Anda dapat mengubah data di halaman Profil atau menghapusnya kapan saja dengan keluar dan membersihkan data browser.",
  },
  {
    title: "6. Perubahan kebijakan",
    text: "Kebijakan ini dapat diperbarui seiring pengembangan EXIT. Versi terbaru selalu tersedia di halaman ini.",
  },
];

function Privacy() {
  return (
    <PublicShell>
      <PublicIntro
        eyebrow="Kebijakan Privasi"
        title="Kebijakan Privasi EXIT"
        description="Draf kebijakan untuk versi prototipe. Detail pengelola dan kontak resmi akan dilengkapi."
      />
      <section className="mx-auto max-w-3xl space-y-8 px-5 py-14 lg:px-8">
        {SECTIONS.map((s) => (
          <div key={s.title}>
            <h2 className="text-lg font-bold text-navy">{s.title}</h2>
            <p className="mt-2 leading-relaxed text-muted-foreground">{s.text}</p>
          </div>
        ))}
      </section>
    </PublicShell>
  );
}
