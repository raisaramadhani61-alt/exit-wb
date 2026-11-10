import logoLight from "@/assets/exit-logo-light.png.asset.json";
import logoDark from "@/assets/exit-logo-dark.png.asset.json";
import markLight from "@/assets/exit-logo-light-mark.png.asset.json";
import markDark from "@/assets/exit-logo-dark-mark.png.asset.json";
import { cn } from "@/lib/utils";

/**
 * Original EXIT logo (extracted from the approved brand artwork).
 * tone="light" → white/gold for navy surfaces; tone="dark" → navy/gold for ivory surfaces.
 * withTagline=false hides "Early Investment Take Over / Your Investment, Your Exit."
 */
export function Logo({
  tone = "light",
  withTagline = true,
  className,
}: {
  tone?: "light" | "dark";
  withTagline?: boolean;
  className?: string;
}) {
  const src = withTagline
    ? tone === "light"
      ? logoLight.url
      : logoDark.url
    : tone === "light"
      ? markLight.url
      : markDark.url;
  return (
    <img
      src={src}
      alt="EXIT — Early Investment Take Over. Your Investment, Your Exit."
      width={withTagline ? 666 : 666}
      height={withTagline ? 312 : 200}
      className={cn("h-auto select-none", className)}
      draggable={false}
    />
  );
}
