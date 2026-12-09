const COLORS = ["#F6DFAE", "#FFE9B8", "#F6DFAE", "#B3262F"];
const ARCS = 6;
const PER_ARC = [0.28, 0.72];

export default function WinterLights() {
  const bulbs = Array.from({ length: ARCS }, (_, a) =>
    PER_ARC.map((t) => ({
      arc: a,
      x: ((a + t) / ARCS) * 100,
      y: 4 + 80 * t * (1 - t),
    }))
  ).flat();

  return (
    <div className="theme-winter absolute top-16 inset-x-0 h-14 pointer-events-none" aria-hidden="true">
      <svg viewBox="0 0 1200 56" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
        <path
          d={`M0 4 ${Array.from({ length: ARCS }, (_, a) => `Q${(a + 0.5) * 200} 44 ${(a + 1) * 200} 4`).join(" ")}`}
          fill="none"
          stroke="rgba(246,223,174,0.35)"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {bulbs.map((b, i) => {
        const color = COLORS[i % COLORS.length];
        return (
          <span
            key={i}
            className={`light-twinkle absolute block w-2.5 h-3.5 rounded-full ${b.arc % 2 ? "max-md:hidden" : ""}`}
            style={{
              left: `${b.x}%`,
              top: b.y,
              background: color,
              boxShadow: `0 0 10px 2px ${color}66`,
              animationDelay: `${(i % 5) * 0.55}s`,
              animationDuration: `${2.2 + (i % 3) * 0.7}s`,
            }}
          />
        );
      })}
    </div>
  );
}
