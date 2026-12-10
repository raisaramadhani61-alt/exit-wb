import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Check, Gavel, MessagesSquare, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/exit/AppHeader";
import {
  EmptyState,
  InstrumentBadge,
  KeyValue,
  Panel,
  SimulationNote,
  StatusBadge,
} from "@/components/exit/ui";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatRupiah, formatTime, initials, parseRupiah } from "@/lib/exit/format";
import { partnerName } from "@/lib/exit/selectors";
import {
  acceptNegotiation,
  fastForward,
  rejectNegotiation,
  sendCounterOffer,
  sendMessage,
  useExit,
} from "@/lib/exit/store";
import type { NegoMessage } from "@/lib/exit/types";
import { cn } from "@/lib/utils";
import { useKycStatus } from "@/lib/kyc";

export const Route = createFileRoute("/_investor/negotiations/$negotiationId")({
  head: () => ({
    meta: [
      { title: "Ruang Negosiasi — EXIT" },
      {
        name: "description",
        content:
          "Chat, ajukan counter-offer, terima atau tolak harga take-over di ruang negosiasi EXIT.",
      },
      { property: "og:title", content: "Ruang Negosiasi — EXIT" },
      {
        property: "og:description",
        content:
          "Chat, ajukan counter-offer, terima atau tolak harga take-over di ruang negosiasi EXIT.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: NegotiationRoom,
});

function Bubble({ m, them, me }: { m: NegoMessage; them: string; me: string }) {
  if (m.kind === "system")
    return (
      <p className="mx-auto max-w-md rounded-full bg-muted px-3 py-1 text-center text-xs text-muted-foreground">
        {m.text}
      </p>
    );
  const mine = m.from === "me";
  const priced = m.kind === "proposal" || m.kind === "accept";
  return (
    <div className={cn("flex gap-2", mine && "flex-row-reverse")}>
      <span
        className={cn(
          "grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold",
          mine ? "bg-gold text-ivory" : "bg-navy text-gold-light",
        )}
      >
        {initials(mine ? me : them)}
      </span>
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm",
          mine ? "bg-beige text-navy" : "border bg-card",
        )}
      >
        {priced && m.price !== undefined && (
          <p
            className={cn(
              "mb-1 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide",
              m.kind === "accept" ? "text-success" : "text-gold-dark",
            )}
          >
            {m.kind === "accept" ? <Check className="size-3.5" /> : <Gavel className="size-3.5" />}
            {m.kind === "accept" ? "Disetujui" : "Usulan harga"} ·{" "}
            <span className="num">{formatRupiah(m.price)}</span>
          </p>
        )}
        {m.kind === "reject" && (
          <p className="mb-1 text-xs font-bold uppercase text-destructive">Ditolak</p>
        )}
        <p className="text-foreground/85">{m.text}</p>
        <p className="mt-1 text-right text-[11px] text-muted-foreground">{formatTime(m.at)}</p>
      </div>
    </div>
  );
}

function NegotiationRoom() {
  const { negotiationId } = Route.useParams();
  const s = useExit();
  const kyc = useKycStatus();
  const n = s.negotiations.find((x) => x.id === negotiationId);
  const [text, setText] = useState("");
  const [counter, setCounter] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const len = n?.messages.length ?? 0;
  useEffect(() => endRef.current?.scrollIntoView({ block: "nearest" }), [len]);

  if (!n)
    return (
      <>
        <AppHeader title="Negosiasi" search={false} />
        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <Panel>
            <EmptyState
              icon={MessagesSquare}
              title="Negosiasi tidak ditemukan"
              action={
                <Button variant="goldOutline" asChild>
                  <Link to="/negotiations">Kembali</Link>
                </Button>
              }
            />
          </Panel>
        </main>
      </>
    );

  const closed = n.status === "Disepakati" || n.status === "Ditolak";
  const myTurn = n.status === "Menunggu Anda";
  const proposals = n.messages.filter(
    (m) => m.price !== undefined && (m.kind === "proposal" || m.kind === "accept"),
  );

  const send = () => {
    if (!kyc.approved || !text.trim()) return;
    sendMessage(n.id, text);
    setText("");
  };
  const propose = () => {
    if (!kyc.approved) return;
    const v = parseRupiah(counter);
    if (!v) return setErr("Masukkan harga.");
    if (v > n.remainingPrincipal)
      return setErr(`Harga tidak boleh melebihi sisa pokok ${formatRupiah(n.remainingPrincipal)}.`);
    setErr(null);
    sendCounterOffer(n.id, v);
    setCounter("");
    toast.success("Counter-offer dikirim.");
  };

  return (
    <>
      <AppHeader title="Ruang Negosiasi" search={false} />
      <main className="space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/negotiations"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark"
        >
          <ArrowLeft className="size-4" /> Kembali ke Negotiations
        </Link>

        <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
          <section className="exit-card flex h-[640px] flex-col">
            <header className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <InstrumentBadge instrument={n.instrument} />
                  <StatusBadge status={n.status} />
                </div>
                <h1 className="mt-1 text-lg font-bold text-navy">{n.title}</h1>
                <p className="text-xs text-muted-foreground">
                  Dengan {n.counterparty} ·{" "}
                  {n.role === "buyer" ? "Anda sebagai pembeli" : "Anda sebagai penjual"}
                </p>
              </div>
              {!closed && !myTurn && (
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!kyc.approved}
                  onClick={() => fastForward(n.id)}
                >
                  Simulasikan respons
                </Button>
              )}
            </header>
            <div className="flex-1 space-y-3 overflow-y-auto bg-background/60 p-5">
              {n.messages.map((m) => (
                <Bubble key={m.id} m={m} them={n.counterparty} me={s.user.name} />
              ))}
              <div ref={endRef} />
            </div>
            <footer className="border-t p-3">
              {closed ? (
                <p className="py-2 text-center text-sm text-muted-foreground">
                  Negosiasi telah {n.status === "Disepakati" ? "disepakati" : "ditutup"}.
                </p>
              ) : (
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    send();
                  }}
                >
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={`Tulis pesan untuk ${n.counterparty}…`}
                    disabled={!kyc.approved}
                    className="h-10 flex-1 rounded-lg border bg-card px-3 text-sm outline-none focus:border-gold/70 disabled:opacity-50"
                  />
                  <Button
                    type="submit"
                    variant="gold"
                    size="icon"
                    aria-label="Kirim pesan"
                    disabled={!kyc.approved}
                  >
                    <Send />
                  </Button>
                </form>
              )}
            </footer>
          </section>

          <div className="space-y-6">
            <Panel title="Posisi Harga">
              <div className="grid gap-3">
                <KeyValue label="Harga awal" value={formatRupiah(n.initialPrice)} />
                <KeyValue
                  label={`Usulan terakhir (${n.latestBy === "me" ? "Anda" : n.counterparty})`}
                  value={<b className="text-gold-dark">{formatRupiah(n.latestPrice)}</b>}
                />
                <KeyValue label="Sisa pokok" value={formatRupiah(n.remainingPrincipal)} />
                <KeyValue label="Pembeli" value={n.buyerName} />
                <KeyValue label="Penjual" value={n.sellerName} />
                <KeyValue label="Mitra" value={partnerName(s, n.partnerId)} />
              </div>
              {!closed && (
                <div className="mt-5 space-y-3 border-t pt-4">
                  {myTurn && (
                    <div className="flex gap-2">
                      <Button
                        variant="gold"
                        className="flex-1"
                        disabled={!kyc.approved}
                        onClick={() => {
                          acceptNegotiation(n.id);
                          toast.success("Harga disepakati.");
                        }}
                      >
                        <Check /> Terima {formatRupiah(n.latestPrice)}
                      </Button>
                    </div>
                  )}
                  <label className="flex h-10 items-center gap-2 rounded-lg border bg-card px-3 focus-within:border-gold/70">
                    <span className="text-sm font-semibold text-muted-foreground">Rp</span>
                    <input
                      inputMode="numeric"
                      value={counter}
                      onChange={(e) => setCounter(e.target.value)}
                      placeholder="Harga counter-offer"
                      disabled={!kyc.approved}
                      className="num w-full bg-transparent text-sm font-semibold outline-none disabled:opacity-50"
                    />
                  </label>
                  {err && <p className="text-sm text-destructive">{err}</p>}
                  <div className="flex gap-2">
                    <Button
                      variant="goldOutline"
                      className="flex-1"
                      disabled={!kyc.approved}
                      onClick={propose}
                    >
                      <Gavel /> Ajukan Counter-Offer
                    </Button>
                    <Button
                      variant="ghost"
                      className="text-destructive"
                      disabled={!kyc.approved}
                      onClick={() => {
                        rejectNegotiation(n.id);
                        toast("Negosiasi ditolak.");
                      }}
                    >
                      <X /> Tolak
                    </Button>
                  </div>
                </div>
              )}
              {n.status === "Disepakati" && n.requestId && (
                <Button variant="gold" className="mt-4 w-full" asChild>
                  <Link to="/requests/$requestId" params={{ requestId: n.requestId }}>
                    Lanjut ke Pembayaran Escrow
                  </Link>
                </Button>
              )}
              {n.status === "Disepakati" && n.offerId && (
                <Button variant="goldOutline" className="mt-4 w-full" asChild>
                  <Link to="/offers">Lihat di My Offers</Link>
                </Button>
              )}
            </Panel>

            <Panel title="Riwayat Harga">
              <ol className="space-y-3">
                {proposals.map((m) => (
                  <li key={m.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          m.kind === "accept"
                            ? "bg-success"
                            : m.from === "me"
                              ? "bg-gold"
                              : "bg-navy",
                        )}
                      />
                      {m.from === "me" ? "Anda" : n.counterparty}
                      {m.kind === "accept" ? " (setuju)" : ""}
                    </span>
                    <span className="num font-semibold text-navy">
                      {formatRupiah(m.price ?? 0)}
                    </span>
                    <span className="text-xs text-muted-foreground">{formatDateTime(m.at)}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          </div>
        </div>
        <SimulationNote>
          Balasan pihak lain disimulasikan otomatis dalam prototipe ini.
        </SimulationNote>
      </main>
    </>
  );
}
