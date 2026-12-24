import defaults from "../../data/fewo.json" with { type: "json" };
import type { Apartment, FewoData } from "@/lib/fewo-utils";
import { readStore, writeStore } from "@/lib/store";

// data/fewo.json stays authoritative for whether an apartment offers an Aufbettung at all
// (fee 0 = no), for the number of persons and for photos that were never stored.
function withDefaults(apt: Apartment): Apartment {
  const preset = defaults.apartments.find((a) => a.id === apt.id);
  // Records from the first version of the site carry the Kinderbett fee as "extraBed".
  const pricing: Partial<Apartment["pricing"]> & { extraBed?: number } = apt.pricing ?? {};
  const aufbettungFee = Number(pricing.aufbettungFee) || 0;
  return {
    ...apt,
    maxPersons: preset?.maxPersons ?? apt.maxPersons,
    images: apt.images?.length ? apt.images : (preset?.images ?? []),
    blockedDates: apt.blockedDates ?? [],
    pricing: {
      perNight: Number(pricing.perNight) || 0,
      kinderbettFee: Number(pricing.kinderbettFee ?? pricing.extraBed) || 0,
      aufbettungFee: preset?.pricing.aufbettungFee === 0 ? 0 : aufbettungFee || (preset?.pricing.aufbettungFee ?? 0),
      cleaningFee: Number(pricing.cleaningFee) || 0,
    },
    discounts: {
      threeNights: Number(apt.discounts?.threeNights) || 0,
      sevenNights: Number(apt.discounts?.sevenNights) || 0,
    },
  };
}

export async function readFewo(): Promise<FewoData> {
  const data = (await readStore<FewoData>("fewo")) ?? defaults;
  return {
    globalBlockedDates: data.globalBlockedDates ?? [],
    apartments: data.apartments.map(withDefaults),
  };
}

export async function writeFewo(data: FewoData): Promise<void> {
  await writeStore("fewo", data);
}
