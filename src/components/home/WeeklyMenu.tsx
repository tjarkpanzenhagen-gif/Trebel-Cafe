import AnimatedSection from "@/components/ui/AnimatedSection";
import SectionLabel from "@/components/ui/SectionLabel";
import Button from "@/components/ui/Button";
import { readMenu } from "@/lib/menu-store";
import { formatDateRange, isActiveWeek, todayInBerlin } from "@/lib/dates";
import { isEintopfSeason, isEintopfUpcoming } from "@/lib/eintopf";
import { EintopfSeason } from "@/components/ui/EintopfSeason";

export default async function WeeklyMenu() {
  const items = await readMenu();
  const todayKey = todayInBerlin();
  const inSeason = isEintopfSeason(todayKey);

  const wochenkarte = items
    .filter((i) => i.kategorie === "wochenkarte" && i.weekStart)
    .sort((a, b) => (a.weekStart! < b.weekStart! ? -1 : 1));

  // Group by month — show current month, or next month if current is empty
  let monthItems = wochenkarte.filter(
    (i) => i.weekStart!.slice(0, 7) === todayKey.slice(0, 7)
  );

  // If no items this month, show next available month
  if (monthItems.length === 0) {
    monthItems = wochenkarte.filter((i) => i.weekStart! >= todayKey).slice(0, 4);
  }

  // If still nothing with dates, fall back to undated wochenkarte items (never to past weeks)
  const displayItems =
    monthItems.length > 0
      ? monthItems
      : items.filter((i) => i.kategorie === "wochenkarte" && !i.weekStart).slice(0, 3);

  if (!inSeason && displayItems.length === 0) return null;

  const referenceMonth =
    monthItems.length > 0
      ? new Date(monthItems[0].weekStart!).toLocaleDateString("de-DE", { month: "long", year: "numeric" })
      : null;

  const cols =
    displayItems.length === 1
      ? "grid-cols-1 max-w-sm mx-auto"
      : displayItems.length === 2
      ? "grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto"
      : displayItems.length === 3
      ? "grid-cols-1 md:grid-cols-3"
      : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4";

  return (
    <section className="py-20 px-6 bg-cream">
      <div className="max-w-6xl mx-auto">
        <AnimatedSection className="text-center mb-12">
          <SectionLabel>Frisch & wechselnd</SectionLabel>
          <h2 className="font-playfair text-3xl md:text-4xl text-espresso">
            {inSeason
              ? "Eintöpfe im Winter"
              : referenceMonth
              ? `Wochenangebote ${referenceMonth}`
              : "Was kocht diese Woche?"}
          </h2>
        </AnimatedSection>

        {inSeason ? (
          <AnimatedSection className="max-w-2xl mx-auto mb-10">
            <EintopfSeason />
          </AnimatedSection>
        ) : (
        <div className={`grid ${cols} gap-6 mb-10`}>
          {displayItems.map((dish, i) => {
            const active = isActiveWeek(dish, todayKey);
            return (
              <AnimatedSection key={dish.id} delay={i * 0.12}>
                <div
                  className={`border rounded-2xl p-6 transition-all duration-300 bg-paper group relative ${
                    active
                      ? "border-terracotta/60 card-warm kraft-texture ring-1 ring-terracotta/20"
                      : "border-sand hover:-translate-y-1 hover:card-warm"
                  }`}
                >
                  {active && (
                    <span className="absolute top-4 right-4 font-dm text-xs text-terracotta bg-terracotta/10 px-2.5 py-1 rounded-full">
                      Diese Woche
                    </span>
                  )}
                  <div
                    className={`h-px bg-terracotta mb-4 transition-all duration-300 ${
                      active ? "w-16" : "w-8 group-hover:w-16"
                    }`}
                  />
                  {dish.weekStart && (
                    <p className="font-dm text-xs text-espresso/70 mb-2 tabular-nums">
                      {formatDateRange(dish.weekStart, dish.weekEnd)}
                    </p>
                  )}
                  <h3 className="font-playfair text-xl text-espresso mb-2">{dish.name}</h3>
                  {dish.description && (
                    <p className="font-dm text-sm text-espresso/70 mb-4 leading-relaxed">
                      {dish.description}
                    </p>
                  )}
                  <p className="font-playfair text-terracotta text-lg font-semibold">{dish.price}</p>
                </div>
              </AnimatedSection>
            );
          })}
        </div>
        )}

        {isEintopfUpcoming(todayKey) && (
          <AnimatedSection className="max-w-2xl mx-auto mb-10">
            <EintopfSeason upcoming />
          </AnimatedSection>
        )}

        <AnimatedSection className="text-center">
          <Button href="/speisekarte" variant="outline">
            Zur vollen Speisekarte
          </Button>
        </AnimatedSection>
      </div>
    </section>
  );
}
