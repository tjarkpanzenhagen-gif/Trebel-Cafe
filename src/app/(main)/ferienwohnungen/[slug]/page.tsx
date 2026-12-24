import { readFewo } from "@/lib/fewo-store";
import { readBookings, getBookedDatesForApartment } from "@/lib/bookings-store";
import { notFound } from "next/navigation";
import Link from "next/link";
import PricingTable from "@/components/fewo/PricingTable";
import BookingForm from "@/components/fewo/BookingForm";
import WeeklyMenuTeaser from "@/components/fewo/WeeklyMenuTeaser";
import AnimatedSection from "@/components/ui/AnimatedSection";
import ImageGallery from "@/components/fewo/ImageGallery";
import { todayInBerlin } from "@/lib/dates";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const { apartments } = await readFewo();
  return apartments.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await readFewo();
  const apt = data.apartments.find((a) => a.slug === slug);
  return {
    title: apt ? `${apt.name} | Trebel Café` : "Ferienwohnung | Trebel Café",
    description: apt?.description,
    alternates: { canonical: `/ferienwohnungen/${slug}` },
  };
}

export default async function ApartmentDetailPage({ params }: Props) {
  const { slug } = await params;
  const [data, bookingsData] = await Promise.all([readFewo(), readBookings()]);
  const apt = data.apartments.find((a) => a.slug === slug);
  if (!apt) notFound();

  const bookedDates = getBookedDatesForApartment(bookingsData.bookings, apt.id);
  const blockedDates = [...data.globalBlockedDates, ...apt.blockedDates];

  return (
    <>
      {/* Header */}
      <section className="bg-espresso text-cream py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-terracotta/8 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-4xl mx-auto relative">
          <Link
            href="/ferienwohnungen"
            className="font-dm text-xs text-cream/60 hover:text-cream transition-colors mb-6 inline-block"
          >
            ← Zurück zur Übersicht
          </Link>
          <div>
            <span className="font-dm text-xs text-cream/60 uppercase tracking-widest">
              Ferienwohnung · Tribsees
            </span>
            <h1 className="font-playfair text-4xl md:text-5xl mt-1">{apt.name}</h1>
            <p className="font-dm text-cream/65 mt-3 leading-relaxed text-sm max-w-xl">
              {apt.description}
            </p>
          </div>

          {/* Amenity badges */}
          <div className="flex flex-wrap gap-2 mt-6">
            <span className="font-dm text-xs text-candle bg-candle/10 border border-candle/30 px-3 py-1.5 rounded-full">
              ✓ Bettwäsche & Handtücher inklusive
            </span>
            <span className="font-dm text-xs text-cream/60 bg-cream/8 border border-cream/15 px-3 py-1.5 rounded-full">
              WLAN
            </span>
            <span className="font-dm text-xs text-cream/60 bg-cream/8 border border-cream/15 px-3 py-1.5 rounded-full">
              Ruhige Lage
            </span>
            <span className="font-dm text-xs text-cream/60 bg-cream/8 border border-cream/15 px-3 py-1.5 rounded-full">
              Bis zu {apt.maxPersons} Personen
            </span>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="bg-cream px-6 py-10">
        <div className="max-w-4xl mx-auto">
          <ImageGallery images={apt.images} alt={apt.name} />
        </div>
      </section>

      {/* Content grid */}
      <section className="bg-cream px-6 pb-20">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
          {/* Left column */}
          <div className="space-y-10">
            <AnimatedSection>
              <h2 className="font-playfair text-2xl text-espresso mb-3">Über die Wohnung</h2>
              <p className="font-dm text-sm text-espresso/70 leading-relaxed">{apt.details}</p>
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <h2 className="font-playfair text-2xl text-espresso mb-3">Preise</h2>
              <PricingTable pricing={apt.pricing} discounts={apt.discounts} />
            </AnimatedSection>

          </div>

          {/* Right column — booking form */}
          <AnimatedSection delay={0.2} className="bg-sand/30 rounded-2xl p-6 h-fit">
            <BookingForm
              apartmentName={apt.name}
              apartmentId={apt.id}
              maxPersons={apt.maxPersons}
              pricing={apt.pricing}
              discounts={apt.discounts}
              blockedDates={blockedDates}
              bookedDates={bookedDates}
              renderedOn={todayInBerlin()}
            />
          </AnimatedSection>
        </div>
      </section>

      {/* Weekly menu */}
      <WeeklyMenuTeaser />
    </>
  );
}
