import Link from "next/link";
import Image from "next/image";
import type { Apartment } from "@/lib/fewo-utils";
import PricingTable from "@/components/fewo/PricingTable";
import AnimatedSection from "@/components/ui/AnimatedSection";

type Props = {
  apartment: Apartment;
  /** The first card is on screen when the page opens. */
  first?: boolean;
};

export default function ApartmentCard({ apartment, first = false }: Props) {
  return (
    <AnimatedSection immediate={first} className="border-b border-sand last:border-b-0">
      <div className="py-16 px-6 max-w-4xl mx-auto">
        {/* Image grid */}
        <div className="flex gap-2 rounded-2xl overflow-hidden mb-10" style={{ height: "288px" }}>
          <div className="relative overflow-hidden flex-[2]">
            <Image
              src={apartment.images[0]}
              alt={apartment.name}
              fill
              preload={first}
              fetchPriority={first ? "high" : undefined}
              className="object-cover transition-transform duration-700 hover:scale-105 photo-warm"
              sizes="(max-width: 700px) 432px, 560px"
            />
          </div>
          <div className="flex flex-col gap-2 flex-1">
            {apartment.images.slice(1, 3).map((src, i) => (
              <div key={i} className="relative overflow-hidden flex-1">
                <Image
                  src={src}
                  alt=""
                  fill
                  className="object-cover transition-transform duration-700 hover:scale-105 photo-warm"
                  sizes="280px"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-10 items-start">
          {/* Info */}
          <div>
            <span className="font-dm text-xs text-espresso/70 uppercase tracking-widest">
              Ferienwohnung · Tribsees
            </span>
            <h2 className="font-playfair text-3xl md:text-4xl text-espresso mt-1 mb-4">
              {apartment.name}
            </h2>
            <p className="font-dm text-sm text-espresso/70 leading-relaxed mb-6">
              {apartment.description}
            </p>

            {/* Amenity badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="font-dm text-xs text-sage bg-sage/10 border border-sage/20 px-3 py-1.5 rounded-full">
                ✓ Bettwäsche & Handtücher inklusive
              </span>
              <span className="font-dm text-xs text-espresso/70 bg-sand/50 px-3 py-1.5 rounded-full">
                WLAN
              </span>
              <span className="font-dm text-xs text-espresso/70 bg-sand/50 px-3 py-1.5 rounded-full">
                Ruhige Lage
              </span>
              <span className="font-dm text-xs text-espresso/70 bg-sand/50 px-3 py-1.5 rounded-full">
                Bis zu {apartment.maxPersons} Personen
              </span>
            </div>
          </div>

          {/* Pricing + CTA */}
          <div className="space-y-4">
            <PricingTable pricing={apartment.pricing} discounts={apartment.discounts} />
            <Link
              href={`/ferienwohnungen/${apartment.slug}`}
              className="block w-full text-center px-6 py-3 rounded-full bg-espresso text-cream font-dm text-sm font-medium hover:bg-terracotta transition-all duration-300"
            >
              Verfügbarkeit & Buchung
            </Link>
          </div>
        </div>
      </div>
    </AnimatedSection>
  );
}
