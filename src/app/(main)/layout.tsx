import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import WinterSnow from "@/components/home/WinterSnow";

// Rendered ahead of time. Admin and booking routes refresh the pages after every write, the hourly
// refresh moves date-based content (Wochenkarte, Eintopf season) along. The visit that finds a page
// older than an hour still gets the old one, unless it is past expireTime (next.config.ts).
export const dynamic = "force-static";
export const revalidate = 3600;

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a
        href="#inhalt"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-full focus:bg-paper focus:text-espresso focus:font-dm focus:text-sm"
      >
        Zum Inhalt springen
      </a>
      <Navigation />
      <WinterSnow />
      <main id="inhalt">{children}</main>
      <Footer />
    </>
  );
}
