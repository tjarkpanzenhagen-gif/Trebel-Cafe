import { Snowflake } from "@/components/ui/Snowflake";
import { randomBetween as rnd } from "@/lib/random";

export default function WinterSnow() {
  const dots = Array.from({ length: 9 }, () => ({
    left: `${rnd(1, 99).toFixed(1)}%`,
    size: Math.round(rnd(3, 8)),
    duration: `${rnd(9, 20).toFixed(1)}s`,
    delay: `-${rnd(0, 20).toFixed(1)}s`,
    sway: `${Math.round(rnd(-40, 40))}px`,
    opacity: rnd(0.45, 0.9).toFixed(2),
  }));
  const flakes = Array.from({ length: 2 }, () => ({
    left: `${rnd(2, 96).toFixed(1)}%`,
    size: Math.round(rnd(14, 24)),
    duration: `${rnd(16, 28).toFixed(1)}s`,
    delay: `-${rnd(0, 28).toFixed(1)}s`,
    sway: `${Math.round(rnd(-50, 50))}px`,
    spin: `${Math.round(rnd(120, 300))}deg`,
  }));

  return (
    <div
      className="theme-winter fixed inset-0 z-30 overflow-hidden pointer-events-none max-md:[&>span:nth-child(n+8)]:hidden"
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
            boxShadow: "0 0 0 1px rgba(95,130,160,0.4), 0 1px 3px rgba(20,34,43,0.18)",
            ["--sway" as string]: d.sway,
            ["--snow-o" as string]: d.opacity,
          }}
        />
      ))}
      {flakes.map((f, i) => (
        <span
          key={`f${i}`}
          className="snow-fall absolute top-0 text-[#6F93AB]"
          style={{
            left: f.left,
            animationDuration: f.duration,
            animationDelay: f.delay,
            ["--sway" as string]: f.sway,
            ["--spin" as string]: f.spin,
            ["--snow-o" as string]: "0.55",
          }}
        >
          <Snowflake size={f.size} />
        </span>
      ))}
    </div>
  );
}
