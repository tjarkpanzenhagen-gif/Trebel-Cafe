export function SnowDrift({ position, frontColor }: { position: "top" | "bottom"; frontColor?: string }) {
  const top = position === "top";
  return (
    <div
      className={`theme-winter absolute inset-x-0 h-6 md:h-9 pointer-events-none ${top ? "top-0 rotate-180 -scale-x-100" : "bottom-0"}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <path d="M0 40V20C120 4 220 30 340 16S560 2 680 18 900 34 1020 14 1150 6 1200 16V40Z" className="text-paper" fill="currentColor" />
        <path d="M0 40V28C100 16 240 36 380 26S620 12 760 26 980 38 1100 24 1170 22 1200 26V40Z" className="text-cream" style={frontColor ? { color: frontColor } : undefined} fill="currentColor" />
      </svg>
    </div>
  );
}
