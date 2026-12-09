export function Snowflake({ size = 24, rotate = 0 }: { size?: number; rotate?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
      <path d="M9.5 3.8 12 6.3l2.5-2.5M9.5 20.2 12 17.7l2.5 2.5M4 9.7l3.4.9-.9 3.4M20 14.3l-3.4-.9.9-3.4M4 14.3l3.4-.9-.9-3.4M20 9.7l-3.4.9.9 3.4" />
    </svg>
  );
}

function rnd(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export type FlakeScatter = { left: string; top: string; size: number; rotate: number; opacity: number };

export function randomFlakeScatter(count: number): FlakeScatter[] {
  return Array.from({ length: count }, () => ({
    left: `${rnd(3, 94).toFixed(1)}%`,
    top: `${rnd(8, 52).toFixed(1)}%`,
    size: Math.round(rnd(11, 20)),
    rotate: Math.round(rnd(0, 60)),
    opacity: Number(rnd(0.45, 0.85).toFixed(2)),
  }));
}
