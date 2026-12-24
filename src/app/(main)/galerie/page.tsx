import type { Metadata } from "next";
import SectionLabel from "@/components/ui/SectionLabel";
import GalerieGrid from "@/components/galerie/GalerieGrid";

export const metadata: Metadata = {
  title: "Galerie | Trebel Café Tribsees",
  description: "Bilder aus dem Trebel Café: Atmosphäre, Kuchen und gemütliche Momente.",
  alternates: { canonical: "/galerie" },
};

const galleryImages = [
  { src: "/images/Cafe/cafe-01.jpg", alt: "Trebel Café Atmosphäre", width: 784, height: 1000 },
  { src: "/images/Cafe/cafe-02.jpg", alt: "Trebel Café Einblick", width: 750, height: 1000 },
  { src: "/images/Cafe/cafe-05.jpg", alt: "Trebel Café Tribsees", width: 777, height: 1000 },
  { src: "/images/Cafe/cafe-06.jpg", alt: "Mini Herz-Torte mit Erdbeeren und Schokolade", width: 1536, height: 2048 },
  { src: "/images/Cafe/cafe-07.jpg", alt: "Mohntorte mit Maracuja-Sahnetupfen", width: 1536, height: 2048 },
  { src: "/images/Cafe/cafe-08.jpg", alt: "Schokoladentorte mit frischen Apfelspalten", width: 1536, height: 2048 },
];

export default function GaleriePage() {
  return (
    <div className="pt-24 px-6 bg-cream min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="animate-fade-in-up text-center py-12">
          <SectionLabel>Einblicke</SectionLabel>
          <h1 className="font-playfair text-5xl text-espresso mb-4">Galerie</h1>
          <p className="font-dm text-espresso/70 max-w-sm mx-auto">
            Atmosphäre, Kuchen und gemütliche Momente aus dem Trebel Café.
          </p>
        </div>

        <GalerieGrid images={galleryImages} />
      </div>
    </div>
  );
}
