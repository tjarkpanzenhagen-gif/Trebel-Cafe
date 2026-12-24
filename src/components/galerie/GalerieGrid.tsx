"use client";

import { useState } from "react";
import Image from "next/image";
import AnimatedSection from "@/components/ui/AnimatedSection";
import { Lightbox } from "@/components/ui/Lightbox";

type GalleryImage = { src: string; alt: string; width: number; height: number };

export default function GalerieGrid({ images }: { images: GalleryImage[] }) {
  const [lightbox, setLightbox] = useState<number | null>(null);

  return (
    <>
      <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 py-8">
        {images.map((img, i) => (
          <AnimatedSection key={img.src} delay={i * 0.06} className="break-inside-avoid mb-4">
            <button
              type="button"
              aria-label={`${img.alt}: vergrößern`}
              className="relative overflow-hidden rounded-2xl group block w-full text-left"
              onClick={() => setLightbox(i)}
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={img.width}
                height={img.height}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 374px"
                className="block w-full h-auto group-hover:scale-105 transition-transform duration-700 photo-warm"
              />
              <div className="absolute inset-0 bg-espresso/0 group-hover:bg-espresso/30 transition-colors duration-300 flex items-end p-4">
                <p className="font-cormorant italic text-white text-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-y-2 group-hover:translate-y-0">
                  {img.alt}
                </p>
              </div>
            </button>
          </AnimatedSection>
        ))}
      </div>

      {lightbox !== null && (
        <Lightbox
          images={images}
          label="Galerie"
          index={lightbox}
          onIndexChange={setLightbox}
          onClose={() => setLightbox(null)}
        />
      )}
    </>
  );
}
