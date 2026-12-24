import type { Metadata } from "next";
import Image from "next/image";
import AnimatedSection from "@/components/ui/AnimatedSection";
import SectionLabel from "@/components/ui/SectionLabel";
import { SnowDrift } from "@/components/ui/SnowDrift";
import { HugeiconsIcon } from "@hugeicons/react";
import { CroissantIcon, HouseHeartIcon, Coffee01Icon, SausageIcon, MilkBottleIcon, IceCream02Icon, JarIcon, EggsIcon } from "@hugeicons/core-free-icons";
import { promises, partners } from "@/lib/content";

const promiseIcons = [CroissantIcon, HouseHeartIcon, Coffee01Icon];
const partnerIcons = { SausageIcon, MilkBottleIcon, IceCream02Icon, JarIcon, EggsIcon };

export const metadata: Metadata = {
  title: "Über uns | Trebel Café Tribsees",
  description: "Das Trebel Café in Tribsees, geführt von Familie Wendel-Bigalke. Kuchen, Torten und Eintöpfe frisch aus eigener Küche, Eis und Brot aus der Region.",
  alternates: { canonical: "/ueber-uns" },
};

export default function UeberUnsPage() {
  return (
    <div className="bg-cream min-h-screen">
      {/* Hero image */}
      <div className="relative h-[26rem] md:h-[34rem] overflow-hidden">
        <Image
          src="/images/Cafe/cafe-03.jpg"
          alt="Das Trebel Café mit Terrasse in Tribsees"
          fill
          className="object-cover object-[68%_60%] md:object-[50%_58%] photo-warm"
          preload
          fetchPriority="high"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espresso/85 via-espresso/25 to-espresso/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-espresso/40 to-transparent md:w-2/3" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="max-w-6xl mx-auto px-6 pb-14 md:pb-20">
            <SectionLabel light>Wer wir sind</SectionLabel>
            <h1 className="font-playfair text-4xl md:text-6xl text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.5)]">Über uns</h1>
          </div>
        </div>
        <SnowDrift position="bottom" />
      </div>

      <div className="max-w-6xl mx-auto px-6 py-20">
        {/* Story */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center mb-20">
          <AnimatedSection>
            <SectionLabel>Unsere Geschichte</SectionLabel>
            <h2 className="font-playfair text-3xl text-espresso mb-6">Familie Wendel-Bigalke</h2>
            <p className="font-dm text-espresso/70 leading-relaxed mb-4">
              Das Trebel Café liegt im Herzen von Tribsees und wird von Familie Wendel-Bigalke geführt.
              Donnerstag bis Montag öffnen wir unsere Türen, für alle, die einen gemütlichen Moment suchen.
            </p>
            <p className="font-dm text-espresso/70 leading-relaxed mb-4">
              Unsere Kuchen, Torten und Eintöpfe werden täglich frisch vor Ort zubereitet.
              Eis und Brot beziehen wir von regionalen Anbietern.
            </p>
          </AnimatedSection>

          <AnimatedSection delay={0.2}>
            <div className="relative h-96 rounded-2xl overflow-hidden shadow-xl">
              <Image
                src="/images/Cafe/wir1.jpg"
                alt="Familie Wendel-Bigalke im Trebel Café"
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 544px"
              />
            </div>
          </AnimatedSection>
        </div>

        {/* Promises */}
        <AnimatedSection className="text-center mb-12">
          <div className="w-16 h-px bg-terracotta mx-auto mb-8" />
          <h2 className="font-playfair text-3xl text-espresso">Warum das Trebel Café?</h2>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {promises.map((p, i) => (
            <AnimatedSection key={p.title} delay={i * 0.15}>
              <div className="text-center p-8 bg-sand/30 rounded-2xl hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <div className="flex justify-center mb-4">
                  <HugeiconsIcon icon={promiseIcons[i]} size={30} color="var(--color-terracotta)" strokeWidth={1.5} />
                </div>
                <h3 className="font-playfair text-xl text-espresso mb-3">{p.title}</h3>
                <p className="font-dm text-sm text-espresso/70 leading-relaxed">{p.text}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>

        {/* Partners */}
        <AnimatedSection className="text-center mt-24 mb-12">
          <div className="w-16 h-px bg-terracotta mx-auto mb-8" />
          <SectionLabel>Aus der Region</SectionLabel>
          <h2 className="font-playfair text-3xl text-espresso mb-4">Unsere Partner</h2>
          <p className="font-dm text-espresso/70 leading-relaxed max-w-xl mx-auto">
            Für Wurst, Milchprodukte, Brot, Eis und Eier arbeiten wir mit Betrieben aus der
            Umgebung zusammen, auf die wir uns verlassen können.
          </p>
        </AnimatedSection>

        <div className="flex flex-wrap justify-center gap-6">
          {partners.map((partner, i) => (
            <AnimatedSection
              key={partner.name}
              delay={i * 0.1}
              className="w-[calc(50%-0.75rem)] md:w-[calc(33.333%-1rem)]"
            >
              <div className="flex flex-col items-center text-center gap-3 p-6 rounded-2xl bg-sand/30 hover:-translate-y-1 hover:shadow-md transition-all duration-300 h-full">
                <HugeiconsIcon
                  icon={partnerIcons[partner.icon]}
                  size={28}
                  color="var(--color-terracotta)"
                  strokeWidth={1.5}
                />
                <div>
                  <p className="font-dm text-sm text-espresso/80">{partner.name}</p>
                  <p className="font-dm text-xs text-espresso/70 mt-1">{partner.product}</p>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </div>
  );
}
