import AnimatedSection from "@/components/ui/AnimatedSection";
import { Snowflake } from "@/components/ui/Snowflake";

export default function Festtagsgruss() {
  return (
    <section className="festive-only py-20 px-6 bg-cream" aria-labelledby="festtagsgruss-heading">
      <AnimatedSection className="max-w-3xl mx-auto">
        <div className="festive-card relative rounded-2xl bg-paper px-8 py-12 md:px-14 md:py-16 text-center">
          <div className="flex items-center justify-center gap-4 text-terracotta mb-6" aria-hidden="true">
            <span className="h-px w-12 bg-terracotta/40" />
            <Snowflake size={22} />
            <span className="h-px w-12 bg-terracotta/40" />
          </div>
          <p className="font-cormorant italic text-xl tracking-widest text-terracotta mb-3">Ein Dankeschön</p>
          <h2 id="festtagsgruss-heading" className="font-playfair text-3xl md:text-4xl text-espresso leading-snug mb-6">
            Wir wünschen euch eine besinnliche Weihnachtszeit
          </h2>
          <p className="font-dm text-sm md:text-base text-espresso font-medium border border-terracotta/30 rounded-3xl px-5 py-2.5 max-w-md mx-auto text-balance mb-8">
            Vom 21. Dezember bis 6. Januar machen wir Pause. Ab Donnerstag, 7. Januar, sind wir wieder für euch da.
          </p>
          <p className="font-dm text-espresso/75 leading-relaxed mb-4">
            Ein schönes Jahr im Trebel Café liegt hinter uns, dank euch. Für eure Besuche, die netten Gespräche
            am Tisch und eure Treue sagen wir von Herzen Danke.
          </p>
          <p className="font-dm text-espresso/75 leading-relaxed mb-8">
            Wir wünschen euch und euren Familien frohe Weihnachten, ruhige Feiertage und einen guten Start ins neue Jahr.
          </p>
          <p className="font-cormorant italic text-2xl text-espresso">Eure Familie Wendel-Bigalke</p>
        </div>
      </AnimatedSection>
    </section>
  );
}
