import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon, TelephoneIcon, Mail01Icon, MapPinIcon } from "@hugeicons/core-free-icons";
import { contact, hours, closures2026 } from "@/lib/content";
import { Leaf, randomLeafScatter } from "@/components/ui/Leaf";
import { Snowflake, randomFlakeScatter } from "@/components/ui/Snowflake";
import { MotionToggle } from "@/components/ui/MotionToggle";

export default function Footer() {
  const scatter = randomLeafScatter(9);
  const flakes = randomFlakeScatter(11);
  return (
    <footer className="bg-espresso text-cream/80 font-dm relative">
      {/* Leaf scatter — marks the fall from the page's warm cream into the espresso footer */}
      <div className="theme-autumn relative h-14 md:h-16 overflow-hidden" aria-hidden="true">
        {scatter.map((leaf, i) => (
          <div
            key={i}
            className="absolute"
            style={{ left: leaf.left, top: leaf.top, width: leaf.size, height: leaf.size, opacity: leaf.opacity }}
          >
            <Leaf color={leaf.color} rotate={leaf.rotate} shape={leaf.shape} />
          </div>
        ))}
      </div>
      <div className="theme-winter relative h-16 md:h-20 overflow-hidden text-white" aria-hidden="true">
        {flakes.map((flake, i) => (
          <div key={i} className="absolute" style={{ left: flake.left, top: flake.top, opacity: flake.opacity }}>
            <Snowflake size={flake.size} rotate={flake.rotate} />
          </div>
        ))}
      </div>
      <div className="max-w-6xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-3 gap-12">
        {/* Brand */}
        <div>
          <h3 className="font-playfair text-cream text-2xl mb-3">Trebel Café</h3>
          <p className="text-sm leading-relaxed italic font-cormorant text-sand text-lg">
            Selbstgebackenes mit Herz, mitten in Tribsees.
          </p>
        </div>

        {/* Hours */}
        <div>
          <h4 className="font-playfair text-cream text-lg mb-4">Öffnungszeiten</h4>
          <div className="flex items-start gap-2.5 mb-1">
            <HugeiconsIcon icon={Clock01Icon} size={15} color="rgba(250,246,240,0.6)" strokeWidth={1.5} className="mt-0.5 flex-shrink-0" />
            <p className="text-sm">{hours.open}</p>
          </div>
          <p className="text-sm mb-4 pl-[23px]">{hours.closed}</p>
          <p className="text-xs text-cream/60 font-medium uppercase tracking-wider mb-2">Schließzeiten 2026</p>
          {closures2026.map((c) => (
            <p key={c} className="text-xs text-cream/60">{c}</p>
          ))}
        </div>

        {/* Contact */}
        <div>
          <h4 className="font-playfair text-cream text-lg mb-4">Kontakt</h4>
          <div className="flex items-center gap-2.5 mb-2">
            <HugeiconsIcon icon={MapPinIcon} size={15} color="rgba(250,246,240,0.6)" strokeWidth={1.5} className="flex-shrink-0" />
            <p className="text-sm">{contact.address}</p>
          </div>
          <div className="flex items-center gap-2.5 mb-2">
            <HugeiconsIcon icon={TelephoneIcon} size={15} color="rgba(250,246,240,0.6)" strokeWidth={1.5} className="flex-shrink-0" />
            <a href={`tel:${contact.phone}`} className="text-sm hover:text-cream transition-colors">
              {contact.phone}
            </a>
          </div>
          <div className="flex items-center gap-2.5 mb-4">
            <HugeiconsIcon icon={Mail01Icon} size={15} color="rgba(250,246,240,0.6)" strokeWidth={1.5} className="flex-shrink-0" />
            <a href={`mailto:${contact.email}`} className="text-sm hover:text-cream transition-colors">
              {contact.email}
            </a>
          </div>
          <a
            href={contact.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-candle hover:text-cream underline-offset-4 hover:underline transition-colors"
          >
            Auf Google Maps öffnen
          </a>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-cream/10 py-6 px-6 max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-cream/60">
        <p>© {new Date().getFullYear()} Trebel Café Tribsees, Familie Wendel-Bigalke</p>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-cream transition-colors flex items-center gap-1.5"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
            </svg>
            Instagram
          </a>
          <MotionToggle />
          <Link href="/impressum" className="hover:text-cream transition-colors">Impressum</Link>
          <Link href="/datenschutz" className="hover:text-cream transition-colors">Datenschutz</Link>
          <a
            href="https://www.tjark-panzenhagen.de/webdesign/tribsees"
            target="_blank"
            rel="noopener"
            className="hover:text-cream transition-colors"
          >
            Website von Tjark Panzenhagen
          </a>
        </div>
      </div>
    </footer>
  );
}
