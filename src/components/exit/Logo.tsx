import { cn } from "@/lib/utils";

/**
 * EXIT logo files are served locally from /public.
 * tone="light" is for dark/navy surfaces; tone="dark" is for light surfaces.
 * withTagline=false uses the compact wordmark for headers and navigation.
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
  const file = withTagline
    ? tone === "light"
      ? "/exit-logo-light.png"
      : "/exit-logo-dark.png"
    : tone === "light"
      ? "/exit-logo-light-mark.png"
      : "/exit-logo-dark-mark.png";

  return (
    <img
      src={file}
      alt="EXIT — Early Investment Take Over. Your Investment, Your Exit."
      width={withTagline ? 776 : 772}
      height={withTagline ? 355 : 265}
      className={cn("h-auto select-none", className)}
      draggable={false}
    />
  );
}
