import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/content";
import fewo from "../../data/fewo.json";

const PAGES = ["", "/speisekarte", "/ferienwohnungen", "/galerie", "/ueber-uns", "/reservierung", "/impressum", "/datenschutz"];

export default function sitemap(): MetadataRoute.Sitemap {
  const apartments = fewo.apartments.map((apt) => `/ferienwohnungen/${apt.slug}`);
  return [...PAGES, ...apartments].map((path) => ({ url: `${SITE_URL}${path}` }));
}
