import { Link, createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  FileText,
  Heart,
  MapPin,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/exit/AppHeader";
import { PartnerAccountGate } from "@/components/exit/PartnerAccountGate";
import {
  InstrumentBadge,
  KeyValue,
  MatchPill,
  Panel,
  PartnerMark,
  StatusBadge,
  matchBarClass,
  matchTextClass,
} from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatDate, formatPercent, formatRupiah, parseRupiah } from "@/lib/exit/format";
import { projectImage } from "@/lib/exit/images";
import { MATCH_LABEL, matchBreakdown, matchLevel, matchReasons } from "@/lib/exit/matching";
import { buildRisk } from "@/lib/exit/risk";
import { INSTRUMENT_LABEL, listingMatch } from "@/lib/exit/selectors";
import { submitTakeoverRequest, toggleFavorite, useExit } from "@/lib/exit/store";
import { usePartnerAccount } from "@/lib/exit/integrations/use-partner-account";
import { cn } from "@/lib/utils";
import { useKycStatus } from "@/lib/kyc";

export const Route = createFileRoute("/_investor/marketplace/$listingId")({
  head: () => ({
  meta: [
    { title: "Detail Penawaran — EXIT Marketplace" },
    {
      name: "description",
      content: "Detail penawaran take-over investasi di EXIT.",
    },
    { property: "og:title", content: "Detail Penawaran — EXIT Marketplace" },
    {
      property: "og:description",
      content: "Detail penawaran take-over investasi di EXIT.",
    },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
}),
  component: ListingDetail,
  notFoundComponent: () => (
    <div className="p-10 text-center">
      <p className="font-bold text-navy">Penawaran tidak ditemukan.</p>
      <Link to="/marketplace" className="mt-3 inline-block font-semibold text-gold-dark">
        Kembali ke Marketplace
      </Link>
    </div>
  ),
});

const levelTone = (lvl: string) =>
  lvl === "Rendah"
    ? "text-success bg-success-soft"
    : lvl === "Sedang"
      ? "text-gold-dark bg-beige"
      : "text-warning bg-warning-soft";

function ListingDetail() {
  const { listingId } = Route.useParams();
  const s = useExit();
  const navigate = useNavigate();
  const kyc = useKycStatus();
  const l = s.listings.find((x) => x.id === listingId);
  const partnerAcc = usePartnerAccount(l?.partnerId ?? "");
  const [img, setImg] = useState(0);
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const risk = useMemo(
    () => (l ? buildRisk(l.grade, l.sector, l.paymentStatus, l.tenorRemaining) : null),
    [l],
  );

  if (!l || !risk) throw notFound();

  const partner = s.partners.find((p) => p.id === l.partnerId);
  const match = listingMatch(s, l);
  const breakdown = matchBreakdown(s.user.riskProfile, l);
  const reasons = matchReasons(s.user.riskProfile, l);
  const fav = s.favorites.includes(l.id);
  const existing = s.requests.find(
    (r) =>
      r.listingId === l.id &&
      r.buyerId === s.session.userId &&
      !["Ditolak", "Selesai"].includes(r.status),
  );
  const otherBuyerCount = new Set(
    s.requests
      .filter(
        (r) =>
          r.listingId === l.id &&
          r.buyerId &&
          r.buyerId !== s.session.userId &&
          !["Ditolak", "Selesai"].includes(r.status),
      )
      .map((r) => r.buyerId),
  ).size;
  const discount = ((l.remainingPrincipal - l.transferPrice) / l.remainingPrincipal) * 100;
  const gallery = l.gallery.length ? l.gallery : [l.image];

  const openRequest = () => {
    if (!kyc.approved) return;
    setPrice(formatRupiah(l.transferPrice).replace("Rp", ""));
    setNote("");
    setErr(null);
    setOpen(true);
  };

  const submit = () => {
    if (!kyc.approved || !partnerAcc.connected) return;
    const value = parseRupiah(price);
    if (value < l.transferPrice * 0.8) {
      setErr(
        `Harga minimal ${formatRupiah(Math.ceil(l.transferPrice * 0.8))} (80% dari harga penawaran).`,
      );
      return;
    }
    if (value > l.transferPrice) {
      setErr(`Harga tidak boleh melebihi harga penawaran ${formatRupiah(l.transferPrice)}.`);
      return;
    }
    const id = submitTakeoverRequest(l.id, value, note);
    setOpen(false);
    if (id) {
      toast.success(
        value < l.transferPrice
          ? "Negosiasi dimulai dengan penjual."
          : "Permintaan take-over dikirim ke penjual.",
      );
      navigate({ to: "/overview" });
    }
  };

  return (
    <>
      <AppHeader title="Detail Penawaran" />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark"
        >
          <ArrowLeft className="size-4" /> Kembali ke Marketplace
        </Link>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <section className="exit-card overflow-hidden">
              <div className="grid gap-0 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                <div className="p-3">
                  <div className="relative overflow-hidden rounded-xl">
                    <img
                      src={projectImage(gallery[img] ?? l.image)}
                      alt={l.title}
                      width={1024}
                      height={640}
                      className="aspect-[16/10] w-full object-cover"
                    />
                    <MatchPill score={match} className="absolute left-3 top-3" />
                  </div>
                  {gallery.length > 1 && (
                    <div className="mt-2 flex gap-2">
                      {gallery.map((g, i) => (
                        <button
                          key={`${g}-${i}`}
                          type="button"
                          onClick={() => setImg(i)}
                          aria-label={`Foto ${i + 1}`}
                          className={cn(
                            "overflow-hidden rounded-lg border-2",
                            i === img ? "border-gold" : "border-transparent opacity-70",
                          )}
                        >
                          <img
                            src={projectImage(g)}
                            alt=""
                            width={1024}
                            height={640}
                            loading="lazy"
                            className="h-14 w-20 object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-col p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <InstrumentBadge instrument={l.instrument} />
                    <span className="text-sm font-medium text-foreground/75">
                      {INSTRUMENT_LABEL[l.instrument]}
                    </span>
                    <StatusBadge status={l.paymentStatus} />
                  </div>
                  <h1 className="mt-3 text-2xl font-extrabold leading-tight text-navy">
                    {l.title}
                  </h1>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-foreground/75">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-4" /> {l.location}
                    </span>
                    <span>Sektor {l.sector}</span>
                    <span>Grade {l.grade}</span>
                  </div>
                  {partner && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl border bg-ivory p-3">
                      <PartnerMark partner={partner} />
                      <div className="min-w-0">
                        <p className="flex items-center gap-1 text-sm font-bold text-navy">
                          {partner.name} <BadgeCheck className="size-4 text-success" />
                        </p>
                        <p className="text-xs text-muted-foreground">{partner.license}</p>
                      </div>
                    </div>
                  )}
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <KeyValue label="Harga Take-Over" value={formatRupiah(l.transferPrice)} />
                    <KeyValue label="Sisa Pokok" value={formatRupiah(l.remainingPrincipal)} />
                    <KeyValue label="Imbal Hasil" value={`${formatPercent(l.returnRate)} p.a.`} />
                    <KeyValue
                      label="Sisa Tenor"
                      value={`${l.tenorRemaining} dari ${l.tenorTotal} bulan`}
                    />
                  </div>
                </div>
              </div>
            </section>

            <Tabs defaultValue="ringkasan">
              <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border bg-card p-1">
                {[
                  ["ringkasan", "Ringkasan"],
                  ["detail", "Detail Investasi"],
                  ["risiko", "Analisis Risiko"],
                  ["mitra", "Mitra & Penerbit"],
                  ["dokumen", "Dokumen"],
                ].map(([v, label]) => (
                  <TabsTrigger
                    key={v}
                    value={v!}
                    className="rounded-lg px-4 py-2 text-sm font-semibold data-[state=active]:bg-beige data-[state=active]:text-gold-dark data-[state=active]:shadow-none"
                  >
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>

              <TabsContent value="ringkasan" className="mt-4">
                <Panel title="Ringkasan Penawaran">
                  <p className="text-[15px] leading-relaxed text-foreground/85">{l.description}</p>
                  <div className="mt-5 grid gap-4 sm:grid-cols-3">
                    <KeyValue label="Diskon dari Sisa Pokok" value={formatPercent(discount)} />
                    <KeyValue
                      label="Estimasi Imbal Hasil Sisa Tenor"
                      value={formatRupiah(
                        (l.remainingPrincipal * l.returnRate * l.tenorRemaining) / 1200,
                      )}
                    />
                    <KeyValue label="Pembayaran Berikutnya" value={formatDate(l.nextPaymentDate)} />
                  </div>
                </Panel>
              </TabsContent>

              <TabsContent value="detail" className="mt-4">
                <Panel title="Detail Investasi">
                  <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
                    {[
                      ["Nilai Investasi Awal", formatRupiah(l.originalInvestment)],
                      ["Sisa Pokok", formatRupiah(l.remainingPrincipal)],
                      ["Harga Take-Over", formatRupiah(l.transferPrice)],
                      ["Imbal Hasil", `${formatPercent(l.returnRate)} p.a.`],
                      ["Angsuran Terbayar", `${l.paidInstallments} dari ${l.totalInstallments}`],
                      ["Penggunaan Dana", l.useOfFunds],
                      ["Jaminan", l.collateral],
                      ["Penjual", `${l.sellerName} · Investor sejak ${l.sellerSince}`],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-muted-foreground">{k}</dt>
                        <dd className="num mt-0.5 text-sm font-semibold text-navy">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </Panel>
              </TabsContent>

              <TabsContent value="risiko" className="mt-4 space-y-4">
                <Panel title="Analisis Risiko EXIT">
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                    <div className="grid size-28 shrink-0 place-items-center rounded-full border-8 border-beige">
                      <div className="text-center">
                        <p className="num text-3xl font-extrabold text-navy">{risk.score}</p>
                        <p className="text-xs text-muted-foreground">dari 100</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Klasifikasi Risiko</p>
                      <p
                        className={cn(
                          "mt-1 inline-flex rounded-lg px-3 py-1 font-bold",
                          levelTone(risk.classification),
                        )}
                      >
                        Risiko {risk.classification}
                      </p>
                      <p className="mt-2 text-sm text-foreground/75">
                        Skor lebih tinggi menunjukkan profil risiko yang lebih sehat berdasarkan
                        penilaian internal EXIT.
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {risk.factors.map((fct) => (
                      <div key={fct.key} className="rounded-xl border p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-navy">{fct.label}</p>
                          <span
                            className={cn(
                              "rounded-md px-2 py-0.5 text-xs font-bold",
                              levelTone(fct.level),
                            )}
                          >
                            {fct.level}
                          </span>
                        </div>
                        <div className="mt-2 flex gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <span
                              key={n}
                              className={cn(
                                "h-1.5 flex-1 rounded-full",
                                n <= fct.score ? "bg-gold" : "bg-muted",
                              )}
                            />
                          ))}
                        </div>
                        <p className="mt-3 text-sm text-foreground/80">{fct.description}</p>
                        <p className="mt-2 text-xs text-muted-foreground">
                          <span className="font-semibold text-foreground/80">Mitigasi:</span>{" "}
                          {fct.mitigation}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5">
                    <p className="font-bold text-navy">Faktor Pendukung</p>
                    <ul className="mt-2 space-y-1.5">
                      {risk.supporting.map((t) => (
                        <li key={t} className="flex gap-2 text-sm text-foreground/80">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="mt-5 flex gap-2 rounded-lg bg-warning-soft px-3 py-2.5 text-xs leading-relaxed text-gold-dark">
                    <ShieldAlert className="size-4 shrink-0" />
                    Penilaian risiko EXIT merupakan analisis internal dan bukan jaminan terhadap
                    kerugian investasi. Kinerja masa lalu tidak menjamin hasil di masa depan.
                  </p>
                </Panel>
              </TabsContent>

              <TabsContent value="mitra" className="mt-4">
                <Panel title="Mitra & Penerbit">
                  {partner && (
                    <div className="flex gap-4">
                      <PartnerMark partner={partner} size="lg" />
                      <div>
                        <p className="flex items-center gap-1 font-bold text-navy">
                          {partner.name} <BadgeCheck className="size-4 text-success" />
                        </p>
                        <p className="text-sm text-foreground/80">{partner.description}</p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {partner.license} · {partner.licenseNo} · TKB90 {partner.tkb90}
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="mt-5 border-t pt-5">
                    <p className="font-bold text-navy">{l.issuer}</p>
                    <p className="mt-1 text-sm text-foreground/80">{l.issuerDescription}</p>
                  </div>
                </Panel>
              </TabsContent>

              <TabsContent value="dokumen" className="mt-4">
                <Panel title="Dokumen Pendanaan & Penerbit">
                  <div className="mb-4 rounded-lg border border-warning/30 bg-warning-soft p-3">
                    <p className="text-xs font-bold text-gold-dark">DOKUMEN SIMULASI</p>
                    <p className="mt-1 text-xs leading-relaxed text-gold-dark">
                      File berikut merupakan contoh informasi pendanaan yang dibuat berdasarkan data
                      listing EXIT. Dokumen ini bukan dokumen resmi penerbit maupun mitra dan tidak
                      dapat digunakan sebagai bukti legalitas atau kepemilikan investasi.
                    </p>
                  </div>

                  {(() => {
                    const sectorDocuments: Record<string, string[]> = {
                      Properti: [
                        "Ringkasan Proyek dan Profil Pengembang",
                        "Rencana Anggaran Biaya Konstruksi",
                        "Rincian Penggunaan Dana Proyek",
                        "Laporan Progres Pembangunan",
                      ],
                      UMKM: [
                        "Profil Usaha dan Pemilik",
                        "Rencana Pengembangan Usaha",
                        "Rincian Penggunaan Dana Operasional",
                        "Proyeksi Pendapatan dan Keuangan",
                      ],
                      Agribisnis: [
                        "Profil Usaha dan Kegiatan Agribisnis",
                        "Rencana Pengadaan Sarana Produksi",
                        "Rincian Penggunaan Dana",
                        "Proyeksi Produksi dan Penjualan",
                      ],
                      Infrastruktur: [
                        "Profil Proyek Infrastruktur",
                        "Rencana Anggaran dan Pengadaan",
                        "Rincian Penggunaan Dana Proyek",
                        "Progres Pelaksanaan Proyek",
                      ],
                      Logistik: [
                        "Profil Perusahaan dan Operasional",
                        "Rencana Pengadaan Armada",
                        "Rincian Penggunaan Dana",
                        "Proyeksi Pendapatan Operasional",
                      ],
                      Kesehatan: [
                        "Profil Usaha dan Fasilitas Kesehatan",
                        "Rencana Pengadaan Peralatan",
                        "Rincian Penggunaan Dana",
                        "Proyeksi Operasional",
                      ],
                    };

                    const documents = sectorDocuments[l.sector] ?? [
                      "Profil Penerbit",
                      "Rencana Penggunaan Dana",
                      "Ringkasan Kegiatan Usaha",
                    ];

                    return (
                      <ul className="divide-y">
                        {documents.map((documentName, index) => {
                          const content = [
                            "DOKUMEN SIMULASI EXIT",
                            "BUKAN DOKUMEN RESMI MITRA ATAU PENERBIT",
                            "",
                            `Nama Dokumen: ${documentName}`,
                            `Nama Penerbit: ${l.issuer}`,
                            `Nama Pendanaan: ${l.title}`,
                            `Sektor: ${l.sector}`,
                            `Lokasi: ${l.location}`,
                            `Mitra Sumber: ${l.partnerId}`,
                            "",
                            "DESKRIPSI PENDANAAN",
                            l.description,
                            "",
                            "RENCANA PENGGUNAAN DANA",
                            l.useOfFunds,
                            "",
                            "INFORMASI JAMINAN",
                            l.collateral,
                            "",
                            "INFORMASI POSISI INVESTASI",
                            `Nilai investasi awal: ${formatRupiah(l.originalInvestment)}`,
                            `Sisa pokok: ${formatRupiah(l.remainingPrincipal)}`,
                            `Harga take-over: ${formatRupiah(l.transferPrice)}`,
                            `Imbal hasil: ${formatPercent(l.returnRate)} p.a.`,
                            `Sisa tenor: ${l.tenorRemaining} bulan`,
                            "",
                            "CATATAN",
                            "Informasi ini merupakan data simulasi untuk keperluan demonstrasi platform EXIT.",
                            "Dokumen resmi dan data terverifikasi harus diperoleh dari mitra sumber investasi.",
                          ].join("\n");

                          const fileUrl = `data:text/plain;charset=utf-8,${encodeURIComponent(content)}`;
                          const fileName = `${l.id}-${index + 1}-${documentName
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, "-")}.txt`;

                          return (
                            <li
                              key={documentName}
                              className="flex flex-wrap items-center justify-between gap-3 py-4"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <FileText className="size-5 shrink-0 text-gold" />
                                <div>
                                  <p className="text-sm font-semibold text-navy">{documentName}</p>
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    File TXT · Data simulasi
                                  </p>
                                </div>
                              </div>

                              <a
                                href={fileUrl}
                                download={fileName}
                                className="rounded-lg border border-gold/40 px-3 py-2 text-xs font-bold text-gold-dark transition hover:bg-beige"
                              >
                                Unduh Dokumen
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    );
                  })()}
                </Panel>
              </TabsContent>
            </Tabs>
          </div>

          <aside className="space-y-4 xl:sticky xl:top-24 xl:h-fit">
            <Panel title="Kecocokan dengan Profil Anda">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Profil risiko: {s.user.riskProfile}
                  </p>
                  <p className={cn("text-sm font-bold", matchTextClass(match))}>
                    {MATCH_LABEL[matchLevel(match)]}
                  </p>
                </div>
                <p className={cn("num text-4xl font-extrabold", matchTextClass(match))}>{match}%</p>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full", matchBarClass(match))}
                  style={{ width: `${match}%` }}
                />
              </div>
<div className="mt-5 space-y-3">
  <p className="text-sm font-semibold text-foreground">
    Rincian penilaian
  </p>

  {breakdown.factors.map((factor) => (
    <div key={factor.key} className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-foreground">
          {factor.label}
        </span>
        <span className="num text-muted-foreground">
          {factor.contribution.toFixed(1).replace(".", ",")} / {factor.weight}
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-amber-600"
          style={{ width: `${factor.fit * 100}%` }}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Bobot penilaian {factor.weight}%
      </p>
    </div>
  ))}
</div>
              <ul className="mt-4 space-y-2">
                {reasons.map((r) => (
                  <li key={r.text} className="flex gap-2 text-sm text-foreground/80">
                    {r.ok ? (
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                    ) : (
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                    )}
                    {r.text}
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-xs text-muted-foreground">
                Skor indikatif, bukan jaminan kesesuaian investasi.
              </p>
            </Panel>

            <div className="exit-card space-y-3 p-5">
              {otherBuyerCount > 0 && (
                <p className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {otherBuyerCount} investor lain
                  </span>{" "}
                  telah mengajukan permintaan take-over untuk penawaran ini.
                </p>
              )}
              {l.mine ? (
                <p className="text-sm text-foreground/80">Ini adalah penawaran Anda sendiri.</p>
              ) : existing ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-foreground/80">Permintaan Anda</span>
                  <StatusBadge status={existing.status} />
                </div>
              ) : l.status !== "Tersedia" ? (
                <p className="flex items-center gap-2 text-sm text-foreground/80">
                  <XCircle className="size-4 text-destructive" />
                  Penawaran sedang dipesan investor lain.
                </p>
              ) : (
                <Button
                  variant="gold"
                  size="lg"
                  className="w-full"
                  onClick={openRequest}
                  disabled={!kyc.approved}
                  title={
                    !kyc.approved ? "Aksi transaksi tersedia setelah KYC disetujui." : undefined
                  }
                >
                  Ajukan Take-Over / Negosiasi
                </Button>
              )}

              <Button variant="goldOutline" className="w-full" onClick={() => toggleFavorite(l.id)}>
                <Heart className={cn(fav && "fill-gold text-gold")} />
                {fav ? "Tersimpan di Favorit" : "Simpan ke Favorit"}
              </Button>
            </div>
          </aside>
        </div>
      </main>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-navy">Ajukan Take-Over</DialogTitle>
            <DialogDescription>
              Ajukan harga sesuai penawaran untuk langsung diproses, atau ajukan harga lebih rendah
              untuk memulai negosiasi.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-xl bg-ivory p-3 text-sm">
              <p className="font-bold text-navy">{l.title}</p>
              <p className="num text-muted-foreground">
                Harga penawaran {formatRupiah(l.transferPrice)} · Sisa pokok{" "}
                {formatRupiah(l.remainingPrincipal)}
              </p>
            </div>
            <div>
              <label htmlFor="offer-price" className="text-sm font-bold text-navy">
                Harga yang Anda ajukan
              </label>
              <div className="mt-1.5 flex h-11 items-center rounded-lg border bg-card px-3 focus-within:border-gold/70">
                <span className="text-sm font-semibold text-muted-foreground">Rp</span>
                <input
                  id="offer-price"
                  inputMode="numeric"
                  value={price}
                  onChange={(e) => {
                    const n = parseRupiah(e.target.value);
                    setPrice(n ? formatRupiah(n).replace("Rp", "") : "");
                  }}
                  className="num h-full flex-1 bg-transparent px-2 text-sm font-semibold text-navy outline-none"
                />
              </div>
            </div>
            <div>
              <label htmlFor="offer-note" className="text-sm font-bold text-navy">
                Catatan untuk penjual (opsional)
              </label>
              <textarea
                id="offer-note"
                rows={3}
                maxLength={400}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1.5 w-full resize-none rounded-lg border bg-card p-3 text-sm outline-none focus:border-gold/70"
              />
            </div>
            {err && <p className="text-sm text-destructive">{err}</p>}
            <p className="text-xs text-muted-foreground">
              Simulasi prototipe — tidak ada transaksi atau pembayaran nyata yang diproses.
            </p>
          </div>
          <PartnerAccountGate partnerId={l.partnerId} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              variant="gold"
              onClick={submit}
              disabled={!kyc.approved || !partnerAcc.connected}
              title={
                !kyc.approved
                  ? "Aksi transaksi tersedia setelah KYC disetujui."
                  : !partnerAcc.connected
                    ? `Selesaikan registrasi di ${partner?.name ?? "mitra"} terlebih dahulu.`
                    : undefined
              }
            >
              Kirim Permintaan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
