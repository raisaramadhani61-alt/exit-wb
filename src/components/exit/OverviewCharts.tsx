import { useEffect, useState } from "react";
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
import { overviewFormat, type overviewData } from "@/lib/exit/overview";

type Data = ReturnType<typeof overviewData>;

export function useOverviewMotion() {
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAnimate(!media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return animate;
}

export function OverviewNumber({
  value,
  kind = "money",
  suffix = "",
}: {
  value: number;
  kind?: "money" | "percent" | "count";
  suffix?: string;
}) {
  const animate = useOverviewMotion();
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    if (!animate) {
      setDisplay(value);
      return;
    }
    const start = performance.now();
    let frame = 0;
    const tick = (at: number) => {
      const fraction = Math.min(1, (at - start) / 700);
      setDisplay(value * (1 - (1 - fraction) ** 3));
      if (fraction < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, animate]);
  return (
    <span aria-label={`${overviewFormat(value, kind)}${suffix}`}>
      {overviewFormat(display, kind)}
      {suffix}
    </span>
  );
}

export function OverviewDonut({ data }: { data: Data }) {
  const animate = useOverviewMotion();
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="overview-allocation">
      <div
        className="overview-donut"
        role="img"
        aria-label={`Ringkasan portofolio, ${overviewFormat(data.summary.totalInvested)}`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              <linearGradient id="overview-navy" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="var(--navy-line)" />
                <stop offset="1" stopColor="var(--navy-deep)" />
              </linearGradient>
              <linearGradient id="overview-steel" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="var(--steel-soft)" />
                <stop offset="1" stopColor="var(--steel)" />
              </linearGradient>
              <linearGradient id="overview-gold" x1="0" y1="0" x2="1" y2="1">
                <stop stopColor="var(--gold-light)" />
                <stop offset="1" stopColor="var(--gold)" />
              </linearGradient>
            </defs>
            <Pie
              data={data.slices.filter((s) => s.value > 0)}
              dataKey="value"
              nameKey="label"
              innerRadius={62}
              outerRadius={88}
              startAngle={90}
              endAngle={-270}
              stroke="var(--card)"
              strokeWidth={2}
              isAnimationActive={animate}
              onMouseLeave={() => setHover(null)}
            >
              {data.slices
                .filter((s) => s.value > 0)
                .map((slice) => (
                  <Cell
                    key={slice.label}
                    fill={`url(#overview-${["navy", "steel", "gold"][slice.index] ?? "navy"})`}
                    className={
                      hover === slice.index
                        ? "overview-slice overview-slice-hover"
                        : "overview-slice"
                    }
                    onMouseEnter={() => setHover(slice.index)}
                  />
                ))}
            </Pie>
            <Tooltip formatter={(value) => overviewFormat(Number(value))} />
          </PieChart>
        </ResponsiveContainer>
        <div className="overview-donut-center">
          <strong>{overviewFormat(data.summary.totalInvested, "compact")}</strong>
          <span>Total Investasi</span>
        </div>
      </div>
      <ul className="overview-legend">
        {data.slices.map((slice) => (
          <li key={slice.label}>
            <span className={`overview-swatch overview-swatch-${slice.index}`} />
            <span className="overview-legend-label">{slice.label}</span>
            <strong>{overviewFormat(slice.percent, "percent")}</strong>
            <span className="overview-legend-value">{overviewFormat(slice.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OverviewPerformance({ data }: { data: Data }) {
  const animate = useOverviewMotion();
  return (
    <div
      className="overview-performance"
      role="img"
      aria-label={`Performa investasi selama ${data.chart.length} bulan`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data.chart} margin={{ top: 12, right: 14, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="overview-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--gold)" stopOpacity={0.25} />
              <stop offset="1" stopColor="var(--gold)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          />
          <YAxis
            width={65}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            tickFormatter={(v: number) => overviewFormat(v, "compact").replace(/^Rp\s?/, "")}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              const point = payload?.[0]?.payload as Data["chart"][number] | undefined;
              if (!active || !point) return null;
              return (
                <div className="rounded-md border bg-card p-3 text-xs shadow-card">
                  <p className="text-muted-foreground">{label}</p>
                  <strong className="mt-1 block text-sm text-navy">
                    {overviewFormat(point.value)}
                  </strong>
                  <p className="mt-1 text-muted-foreground">
                    Modal + estimasi akumulasi imbal hasil
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke="var(--gold)"
            strokeWidth={2.5}
            fill="url(#overview-area)"
            dot={{ r: 3, fill: "var(--gold)", strokeWidth: 0 }}
            activeDot={{ r: 5 }}
            isAnimationActive={animate}
            animationDuration={800}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
