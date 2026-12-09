import { Snowflake } from "@/components/ui/Snowflake";

function rnd(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export default function WinterSnow({ dotCount = 14, flakeCount = 3, fixed = false }: { dotCount?: number; flakeCount?: number; fixed?: boolean }) {
  const dots = Array.from({ length: dotCount }, () => ({
    left: `${rnd(1, 99).toFixed(1)}%`,
    size: Math.round(rnd(3, 8)),
    duration: `${rnd(9, 20).toFixed(1)}s`,
    delay: `-${rnd(0, 20).toFixed(1)}s`,
    sway: `${Math.round(rnd(-40, 40))}px`,
    opacity: rnd(0.45, 0.9).toFixed(2),
  }));
  const flakes = Array.from({ length: flakeCount }, () => ({
    left: `${rnd(2, 96).toFixed(1)}%`,
    size: Math.round(rnd(14, 24)),
    duration: `${rnd(16, 28).toFixed(1)}s`,
    delay: `-${rnd(0, 28).toFixed(1)}s`,
    sway: `${Math.round(rnd(-50, 50))}px`,
    spin: `${Math.round(rnd(120, 300))}deg`,
  }));

  return (
    <div
      className={`theme-winter overflow-hidden pointer-events-none max-md:[&>span:nth-child(n+8)]:hidden ${fixed ? "fixed inset-0 z-30" : "absolute top-16 inset-x-0 bottom-0"}`}
      aria-hidden="true"
    >
      {dots.map((d, i) => (
        <span
          key={`d${i}`}
          className="snow-fall absolute top-0 rounded-full bg-white"
          style={{
            left: d.left,
            width: d.size,
            height: d.size,
            animationDuration: d.duration,
            animationDelay: d.delay,
            boxShadow: fixed
              ? "0 0 0 1px rgba(95,130,160,0.4), 0 1px 3px rgba(20,34,43,0.18)"
              : "0 0 5px 1px rgba(255,255,255,0.55), 0 0 0 1px rgba(120,150,175,0.25)",
            ["--sway" as string]: d.sway,
            ["--snow-o" as string]: d.opacity,
          }}
        />
      ))}
      {flakes.map((f, i) => (
        <span
          key={`f${i}`}
          className={`snow-fall absolute top-0 ${fixed ? "text-[#6F93AB]" : "text-white"}`}
          style={{
            left: f.left,
            animationDuration: f.duration,
            animationDelay: f.delay,
            ["--sway" as string]: f.sway,
            ["--spin" as string]: f.spin,
            ["--snow-o" as string]: fixed ? "0.55" : "0.85",
          }}
        >
          <Snowflake size={f.size} />
        </span>
      ))}
    </div>
  );
}
