import { closurePeriods, contact, SITE_URL } from "@/lib/content";

const cafe = {
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  "@id": `${SITE_URL}/#cafe`,
  name: "Trebel Café",
  url: SITE_URL,
  image: `${SITE_URL}/images/Cafe/cafe-03.jpg`,
  telephone: "+49 38320 649921",
  email: contact.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tribsees",
    addressRegion: "Mecklenburg-Vorpommern",
    addressCountry: "DE",
  },
  geo: { "@type": "GeoCoordinates", latitude: 54.0949106, longitude: 12.7576625 },
  hasMap: contact.mapsUrl,
  sameAs: [contact.instagramUrl],
  hasMenu: `${SITE_URL}/speisekarte`,
  acceptsReservations: `${SITE_URL}/reservierung`,
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Thursday", "Friday", "Saturday", "Sunday", "Monday"],
    opens: "09:00",
    closes: "17:00",
  },
  specialOpeningHoursSpecification: closurePeriods.map(({ from, to }) => ({
    "@type": "OpeningHoursSpecification",
    opens: "00:00",
    closes: "00:00",
    validFrom: from,
    validThrough: to,
  })),
};

export function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(cafe).replace(/</g, "\\u003c") }}
    />
  );
}
