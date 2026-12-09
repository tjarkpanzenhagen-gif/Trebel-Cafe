import AnimatedSection from "@/components/ui/AnimatedSection";
import SectionLabel from "@/components/ui/SectionLabel";
import { HugeiconsIcon } from "@hugeicons/react";
import { CroissantIcon, HouseHeartIcon, Coffee01Icon } from "@hugeicons/core-free-icons";
import { promises } from "@/lib/content";

const icons = [CroissantIcon, HouseHeartIcon, Coffee01Icon];

export default function Promise() {
  return (
    <section className="bg-sand/40 py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <AnimatedSection className="text-center mb-12">
          <SectionLabel>Was uns ausmacht</SectionLabel>
          <h2 className="font-playfair text-3xl md:text-4xl text-espresso">
            Unser Versprechen
          </h2>
        </AnimatedSection>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-terracotta/25">
          {promises.map((p, i) => (
            <AnimatedSection key={p.title} delay={i * 0.15}>
              <div className="py-8 md:py-2 md:px-10">
                <HugeiconsIcon
                  icon={icons[i]}
                  size={32}
                  color="var(--color-terracotta)"
                  strokeWidth={1.5}
                  className="mb-4"
                />
                <h3 className="font-playfair text-xl text-espresso mb-3">{p.title}</h3>
                <p className="font-dm text-sm text-espresso/70 leading-relaxed">{p.text}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}
