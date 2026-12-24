import Image from "next/image";
import Button from "@/components/ui/Button";
import AutumnLeaves from "@/components/home/AutumnLeaves";
import WinterLights from "@/components/home/WinterLights";
import { SnowDrift } from "@/components/ui/SnowDrift";

export default function Hero() {
  return (
    <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background image with Ken-Burns */}
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src="/images/Cafe/cafe-03.jpg"
          alt="Das Trebel Café in Tribsees mit Terrasse und Gartenmöbeln vor dem Haus"
          fill
          preload
          fetchPriority="high"
          className="object-cover object-center animate-ken-burns photo-warm"
          sizes="100vw"
        />
      </div>

      {/* Cool dusk sky above, warm hearth glow below — the contrast is what reads as "cozy", not a flat orange wash */}
      <div className="absolute inset-0 hero-dusk" />
      <div className="absolute inset-0 hero-glow" />

      <div className="theme-autumn contents"><AutumnLeaves /></div>
      <WinterLights />
      <SnowDrift position="bottom" frontColor="color-mix(in srgb, var(--color-sand) 40%, var(--color-cream))" />

      {/* Grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          backgroundSize: "128px 128px",
        }}
      />

      {/* Content */}
      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <p className="font-cormorant italic font-medium hero-accent text-xl md:text-2xl tracking-[0.2em] mb-4 [text-shadow:0_1px_14px_rgba(0,0,0,0.55)]">
          <span className="theme-autumn">Herzlich willkommen</span>
          <span className="theme-winter festive-off">Gemütliche Winterzeit bei uns</span>
          <span className="festive-only">Frohe Festtage im Trebel Café</span>
        </p>
        <h1 className="font-playfair text-white text-4xl md:text-6xl lg:text-7xl font-semibold leading-tight mb-6">
          Selbstgebackenes mit Herz,<br />
          <span className="hero-accent">mitten in Tribsees.</span>
        </h1>
        <p className="font-dm text-cream/80 text-lg md:text-xl mb-10 max-w-xl mx-auto leading-relaxed">
          Familie Wendel-Bigalke begrüßt euch{" "}
          <span className="hero-accent font-medium">Do – Mo von 9 bis 17 Uhr</span>.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button href="/speisekarte" variant="filled">
            Speisekarte entdecken
          </Button>
          <Button href="/reservierung" variant="outline-light">
            Tisch reservieren
          </Button>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 [:root[data-theme=winter]_&]:bottom-14 [@media(max-height:700px)]:hidden left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-cream/80">
        <p className="text-xs tracking-widest uppercase font-dm">Scroll</p>
        <div className="w-px h-8 bg-cream/30" />
      </div>
    </section>
  );
}
