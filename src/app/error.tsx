"use client";

import { contact } from "@/lib/content";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="min-h-screen bg-cream flex items-center justify-center px-6">
      <div className="text-center max-w-md">
        <h1 className="font-playfair text-2xl text-espresso mb-4">Diese Seite lädt gerade nicht</h1>
        <p className="font-dm text-sm text-espresso/70 leading-relaxed mb-8">
          Bitte versuchen Sie es gleich noch einmal. Telefonisch erreichen Sie uns unter {contact.phone}.
        </p>
        <button
          type="button"
          onClick={retry}
          className="px-6 py-3 rounded-full bg-espresso text-cream font-dm text-sm hover:bg-terracotta transition-colors duration-300"
        >
          Erneut versuchen
        </button>
      </div>
    </main>
  );
}
