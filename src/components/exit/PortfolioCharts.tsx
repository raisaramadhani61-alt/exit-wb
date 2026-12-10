import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatPercent, formatRupiah, formatRupiahShort } from "@/lib/exit/format";
import type { AllocationSlice, PerformancePoint } from "@/lib/exit/portfolio";

/** Slice colours follow the approved design: navy, gold, steel, then softer tints. */
export const SLICE_COLORS = [
  "var(--navy)",
  "var(--gold)",
  "var(--steel-soft)",
  "var(--steel)",
  "var(--gold-light)",
  "var(--navy-line)",
];

export function AllocationDonut({
  slices,
  centerLabel,
  centerValue,
}: {
  slices: AllocationSlice[];
  centerLabel: string;
  centerValue: string;
}) {
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative size-[190px] shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="value"
              nameKey="label"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={slices.length > 1 ? 2 : 0}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              isAnimationActive={false}
            >
              {slices.map((s, i) => (
                <Cell key={s.key} fill={SLICE_COLORS[i % SLICE_COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="num text-lg font-extrabold leading-tight text-navy">{centerValue}</p>
            <p className="text-xs text-muted-foreground">{centerLabel}</p>
          </div>
        </div>
      </div>
      <ul className="w-full min-w-0 flex-1 divide-y">
        {slices.map((s, i) => (
          <li key={s.key} className="flex items-center gap-3 py-2.5 text-sm">
            <span
              className="size-3 shrink-0 rounded-[3px]"
              style={{ background: SLICE_COLORS[i % SLICE_COLORS.length] }}
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold text-navy">{s.label}</span>
              <span className="num block text-xs text-muted-foreground">
                {formatRupiah(s.value)}
              </span>
            </span>
            <span className="num shrink-0 text-right font-bold text-navy">
              {formatPercent(s.percent, 0)}
            </span>
          </li>
        ))}
        {slices.length === 0 && (
          <li className="py-6 text-center text-sm text-muted-foreground">
            Belum ada posisi aktif.
          </li>
        )}
      </ul>
    </div>
  );
}

export function PerformanceChart({ data }: { data: PerformancePoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="exit-perf-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--gold)" stopOpacity={0.28} />
              <stop offset="1" stopColor="var(--gold)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
          />
          <YAxis
            width={64}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
            tickFormatter={(v: number) => formatRupiahShort(v).replace("Rp ", "")}
          />
          <Tooltip
            cursor={{ stroke: "var(--gold)", strokeDasharray: "4 4" }}
            content={({ active, payload, label }) => {
              const p = payload?.[0]?.payload as PerformancePoint | undefined;
              if (!active || !p) return null;
              return (
                <div className="rounded-lg border bg-card px-3 py-2 text-xs shadow-md">
                  <p className="font-semibold text-muted-foreground">{label}</p>
                  <p className="num mt-0.5 text-sm font-bold text-navy">{formatRupiah(p.earned)}</p>
                  <p className="text-muted-foreground">Imbal hasil kumulatif</p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="earned"
            stroke="var(--gold)"
            strokeWidth={2.5}
            fill="url(#exit-perf-fill)"
            dot={{ r: 3.5, fill: "var(--gold)", strokeWidth: 0 }}
            activeDot={{ r: 5, fill: "var(--gold)", stroke: "var(--card)", strokeWidth: 2 }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
