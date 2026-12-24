"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

type LightboxImage = { src: string; alt: string; width?: number; height?: number };

type Props = {
  images: LightboxImage[];
  label: string;
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  thumbnails?: boolean;
};

const arrowClass =
  "absolute top-1/2 -translate-y-1/2 text-white/80 hover:text-white w-11 h-11 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors text-2xl z-10";

function openModal(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

// Every way out goes through dialog.close(), so the browser hands focus back to the photo.
export function Lightbox({ images, label, index, onIndexChange, onClose, thumbnails = false }: Props) {
  const pickerRef = useRef<HTMLDivElement>(null);
  // The apartment photos come without a size, they are all 3:2.
  const { src, alt, width = 1536, height = 1024 } = images[index];
  const displayWidth = `min(88vw, ${Math.round((80 * width) / height)}vh)`;

  useEffect(() => {
    pickerRef.current?.children[index]?.scrollIntoView({ inline: "center", behavior: "smooth", block: "nearest" });
  }, [index]);

  function step(by: number) {
    onIndexChange((index + by + images.length) % images.length);
  }

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <dialog
      ref={openModal}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="fixed inset-0 w-full h-full max-w-none max-h-none bg-black/92 flex items-center justify-center"
    >
      <button
        type="button"
        onClick={(e) => e.currentTarget.closest("dialog")?.close()}
        className="absolute top-4 right-4 text-white/80 hover:text-white font-dm text-xs px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors z-10"
      >
        ✕ Schließen
      </button>

      <div aria-live="polite" className="absolute top-4 left-1/2 -translate-x-1/2 font-dm text-xs text-white/70">
        {index + 1} / {images.length}
      </div>

      <button type="button" onClick={() => step(-1)} aria-label="Vorheriges Foto" className={`${arrowClass} left-4`}>
        ‹
      </button>

      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={displayWidth}
        loading="eager"
        style={{ width: displayWidth }}
        className="h-auto rounded-xl shadow-2xl photo-warm"
      />

      <button type="button" onClick={() => step(1)} aria-label="Nächstes Foto" className={`${arrowClass} right-4`}>
        ›
      </button>

      <div className="absolute bottom-3 inset-x-0 px-4 py-1 overflow-x-auto">
        <div ref={pickerRef} className="flex gap-2 w-max mx-auto">
          {images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              onClick={() => onIndexChange(i)}
              aria-label={`Foto ${i + 1} anzeigen`}
              aria-current={i === index}
              className={
                thumbnails
                  ? `flex-shrink-0 w-14 h-9 rounded-md overflow-hidden border-2 transition-all duration-200 ${
                      i === index
                        ? "border-terracotta scale-110 shadow-lg"
                        : "border-white/15 hover:border-white/40 opacity-60 hover:opacity-100"
                    }`
                  : `w-1.5 h-1.5 rounded-full transition-all ${
                      i === index ? "bg-white scale-125" : "bg-white/30 hover:bg-white/60"
                    }`
              }
            >
              {thumbnails && (
                <Image src={image.src} alt="" width={112} height={72} sizes="56px" className="w-full h-full object-cover photo-warm" />
              )}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
