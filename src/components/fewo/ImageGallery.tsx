"use client";

import { useState } from "react";
import Image from "next/image";
import { Lightbox } from "@/components/ui/Lightbox";

// The photos are landscape and cover fixed-height cells, so the cell height sets the needed width.
const CELLS = [
  { span: "row-span-2", sizes: "660px" },
  { span: "", sizes: "360px" },
  { span: "", sizes: "360px" },
];

export default function ImageGallery({ images, alt }: { images: string[]; alt: string }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const remaining = images.length - CELLS.length;

  return (
    <>
      <div className="grid gap-2 rounded-2xl overflow-hidden" style={{ height: "440px", gridTemplateColumns: "3fr 2fr", gridTemplateRows: "1fr 1fr" }}>
        {images.slice(0, CELLS.length).map((src, i) => (
          <button
            key={src}
            type="button"
            aria-label={`${alt}: Foto ${i + 1} vergrößern`}
            className={`relative overflow-hidden group block ${CELLS[i].span}`}
            onClick={() => setLightbox(i)}
          >
            <Image
              src={src}
              alt=""
              fill
              sizes={CELLS[i].sizes}
              loading="eager"
              fetchPriority={i === 0 ? "high" : undefined}
              className="object-cover transition-transform duration-700 group-hover:scale-105 photo-warm"
            />
            {i === CELLS.length - 1 && remaining > 0 ? (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center gap-1">
                <span className="font-playfair text-2xl text-white">+{remaining}</span>
                <span className="font-dm text-xs text-white/70">weitere Fotos</span>
              </div>
            ) : (
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            )}
          </button>
        ))}
      </div>

      {images.length > 1 && (
        <button
          type="button"
          onClick={() => setLightbox(0)}
          className="mt-3 font-dm text-xs text-espresso/70 hover:text-espresso transition-colors underline underline-offset-4"
        >
          Alle {images.length} Fotos anzeigen
        </button>
      )}

      {lightbox !== null && (
        <Lightbox
          images={images.map((src, i) => ({ src, alt: `${alt}, Foto ${i + 1}` }))}
          label={`${alt}: Fotos`}
          index={lightbox}
          onIndexChange={setLightbox}
          onClose={() => setLightbox(null)}
          thumbnails
        />
      )}
    </>
  );
}
