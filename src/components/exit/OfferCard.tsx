import { Link } from "@tanstack/react-router";
import { ArrowRight, Heart, MapPin } from "lucide-react";
import { InstrumentBadge, MatchPill, PartnerName } from "./ui";
import { formatPercent, formatRupiah } from "@/lib/exit/format";
import { projectImage } from "@/lib/exit/images";
import type { Listing, Partner } from "@/lib/exit/types";
import { toggleFavorite } from "@/lib/exit/store";
import { cn } from "@/lib/utils";

export function OfferCard({
  listing,
  partner,
  match,
  favorite,
  layout = "grid",
}: {
  listing: Listing;
  partner: Partner | undefined;
  match: number;
  favorite: boolean;
  layout?: "grid" | "list";
}) {
  const list = layout === "list";
  return (
    <article
      className={cn(
        "exit-card group overflow-hidden transition-shadow hover:shadow-raised",
        list && "flex flex-col sm:flex-row",
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden",
          list ? "h-40 sm:h-auto sm:w-64 sm:shrink-0" : "h-[150px]",
        )}
      >
        <img
          src={projectImage(listing.image)}
          alt={listing.title}
          loading="lazy"
          width={1024}
          height={640}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <MatchPill score={match} className="absolute left-3 top-3" />
        <button
          type="button"
          onClick={() => toggleFavorite(listing.id)}
          aria-pressed={favorite}
          aria-label={favorite ? "Hapus dari favorit" : "Simpan ke favorit"}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-card/95 text-navy shadow-sm hover:text-gold-dark"
        >
          <Heart className={cn("size-[18px]", favorite && "fill-gold text-gold")} strokeWidth={2} />
        </button>
        {listing.mine && (
          <span className="absolute bottom-3 left-3 rounded-md bg-navy px-2 py-0.5 text-xs font-semibold text-gold-light">
            Penawaran Anda
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[44px] text-[15px] font-bold leading-snug text-navy">
          {listing.title}
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2 text-sm text-foreground/80">
          <span className="flex min-w-0 items-center gap-2">
            <InstrumentBadge instrument={listing.instrument} />
            {partner && <PartnerName partner={partner} className="truncate" />}
          </span>
          <span className="flex shrink-0 items-center gap-1 text-foreground/70">
            <MapPin className="size-3.5" />
            {listing.location}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div>
            <p className="num text-sm font-extrabold text-navy">
              {formatRupiah(listing.transferPrice, { spaced: true })}
            </p>
            <p className="text-xs text-muted-foreground">Harga Take-Over</p>
          </div>
          <div>
            <p className="num text-sm font-extrabold text-navy">
              {formatPercent(listing.returnRate)} p.a.
            </p>
            <p className="text-xs text-muted-foreground">Imbal Hasil</p>
          </div>
          <div>
            <p className="num text-sm font-extrabold text-navy">{listing.tenorRemaining} bulan</p>
            <p className="text-xs text-muted-foreground">Sisa Tenor</p>
          </div>
        </div>
        <p className="num mt-2 text-xs text-muted-foreground">
          Sisa pokok{" "}
          <span className="font-semibold text-foreground/80">
            {formatRupiah(listing.remainingPrincipal)}
          </span>
          {" · "}
          {listing.paymentStatus}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold text-navy">
              Grade {listing.grade}
            </span>
            <span className="rounded-md bg-muted px-2 py-1 text-xs font-semibold text-navy">
              {listing.sector}
            </span>
          </div>
          <Link
            to="/marketplace/$listingId"
            params={{ listingId: listing.id }}
            className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border border-gold/70 px-3 text-sm font-semibold text-gold-dark hover:bg-beige"
          >
            Lihat Detail <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
