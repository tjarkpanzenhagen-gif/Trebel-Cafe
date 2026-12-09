import AnimatedSection from "@/components/ui/AnimatedSection";
import SectionLabel from "@/components/ui/SectionLabel";
import Button from "@/components/ui/Button";
import { buffetDates } from "@/lib/content";

export default function BuffetDates() {
  return (
    <section className="py-20 px-6 bg-cream">
      <div className="max-w-6xl mx-auto">
        <AnimatedSection className="text-center mb-10">
          <SectionLabel>Besondere Momente</SectionLabel>
          <h2 className="font-playfair text-3xl md:text-4xl text-espresso mb-4">
            {buffetDates.length > 1 ? "Nächste Frühstücksbuffets" : "Nächstes Frühstücksbuffet"}
          </h2>
          <p className="font-dm text-espresso/70 max-w-md mx-auto">
            Unser Frühstücksbuffet ist ein besonderes Erlebnis, und Plätze sind begrenzt.
          </p>
        </AnimatedSection>

        <div className="flex flex-col items-center gap-8 mb-10">
          {buffetDates.map((event, i) => (
            <AnimatedSection key={event.date} delay={i * 0.15} className="text-center">
              <p className="font-playfair text-4xl md:text-5xl text-espresso">{event.date}</p>
              <p className="font-cormorant italic text-xl text-terracotta mt-1">{event.detail}</p>
              <p className="font-dm text-sm text-espresso/70 mt-3">{event.note}</p>
            </AnimatedSection>
          ))}
        </div>

        <AnimatedSection className="text-center">
          <Button href="/reservierung" variant="filled">
            Jetzt reservieren
          </Button>
        </AnimatedSection>
      </div>
    </section>
  );
}
