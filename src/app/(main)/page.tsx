import type { Metadata } from "next";
import Hero from "@/components/home/Hero";
import Promise from "@/components/home/Promise";
import WeeklyMenu from "@/components/home/WeeklyMenu";
import AboutTeaser from "@/components/home/AboutTeaser";
import BuffetDates from "@/components/home/BuffetDates";
import FewoTeaser from "@/components/home/FewoTeaser";
import Festtagsgruss from "@/components/home/Festtagsgruss";
import { StructuredData } from "@/components/home/StructuredData";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <>
      <StructuredData />
      <Hero />
      <Promise />
      <WeeklyMenu />
      <AboutTeaser />
      <Festtagsgruss />
      <BuffetDates />
      <FewoTeaser />
    </>
  );
}
