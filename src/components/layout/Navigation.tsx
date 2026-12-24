"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/speisekarte", label: "Speisekarte" },
  { href: "/ueber-uns", label: "Über uns" },
  { href: "/ferienwohnungen", label: "Ferienwohnungen" },
  { href: "/galerie", label: "Galerie" },
];

const overlayItem =
  "transition-[opacity,translate] duration-400 ease-out starting:opacity-0 motion-safe:starting:translate-y-5";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

export default function Navigation() {
  const scrolled = useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > 40,
    () => false
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const isTransparent = pathname === "/" && !scrolled;
  const linkColor = isTransparent && !menuOpen ? "text-white" : "text-espresso";

  // Other links close the menu through the pathname effect, once the new page is ready.
  function closeOnCurrentPage(href: string) {
    if (href === pathname) setMenuOpen(false);
  }

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-4 pointer-events-none">
        <div
          className={`mx-auto h-16 flex items-center justify-between px-6 pointer-events-auto transition-[max-width,margin,border-radius,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
            isTransparent
              ? "max-w-[1440px] mt-0 rounded-none bg-transparent"
              : "max-w-[800px] mt-3 rounded-[50px] bg-cream/95 backdrop-blur-md shadow-[0_2px_20px_color-mix(in_srgb,var(--color-espresso)_10%,transparent)]"
          }`}
        >
          {/* Logo */}
          <Link
            href="/"
            onClick={() => closeOnCurrentPage("/")}
            className={`font-playfair text-xl font-semibold ${linkColor} transition-colors duration-300`}
          >
            Trebel Café
          </Link>

          {/* Desktop links */}
          <nav aria-label="Hauptnavigation" className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`relative text-sm tracking-wide ${linkColor} transition-colors duration-300 group`}
              >
                {link.label}
                <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-terracotta transition-all duration-300 group-hover:w-full" />
              </Link>
            ))}
            <Link
              href="/reservierung"
              className="ml-2 px-5 py-2 rounded-full bg-terracotta text-white text-sm font-medium hover:bg-ember-deep transition-all duration-300"
            >
              Tisch reservieren
            </Link>
          </nav>

          {/* Mobile hamburger */}
          <button
            ref={menuButton}
            type="button"
            className={`md:hidden relative after:absolute after:-inset-3 flex flex-col gap-1.5 ${linkColor}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Menü schließen" : "Menü öffnen"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className={`block w-6 h-px bg-current transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block w-6 h-px bg-current transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block w-6 h-px bg-current transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
      </header>

      {/* Mobile fullscreen overlay */}
      <nav
        id="mobile-menu"
        aria-label="Hauptnavigation"
        className={`fixed inset-0 z-40 bg-cream flex-col items-center justify-center gap-8 transition-[opacity,display] transition-discrete duration-300 starting:opacity-0 ${
          menuOpen ? "flex md:hidden" : "hidden opacity-0"
        }`}
      >
        {navLinks.map((link, i) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => closeOnCurrentPage(link.href)}
            className={`font-playfair text-3xl text-espresso ${overlayItem}`}
            style={{ transitionDelay: `${i * 0.1}s` }}
          >
            {link.label}
          </Link>
        ))}
        <Link
          href="/reservierung"
          onClick={() => closeOnCurrentPage("/reservierung")}
          className={`px-8 py-3 rounded-full bg-terracotta text-white font-medium text-lg ${overlayItem}`}
          style={{ transitionDelay: `${navLinks.length * 0.1}s` }}
        >
          Tisch reservieren
        </Link>
      </nav>
    </>
  );
}
