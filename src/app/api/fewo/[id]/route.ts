import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse, serverError, unauthorized } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";
import { readFewo, writeFewo } from "@/lib/fewo-store";
import { withStoreLock } from "@/lib/store";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthenticated(request)) return unauthorized();
  try {
    const { id } = await params;
    const { pricing, discounts } = await request.json();
    if (!(Number(pricing?.perNight) > 0) || !discounts) {
      return errorResponse(400, "Bitte einen Preis pro Nacht angeben");
    }
    const apartment = await withStoreLock("fewo", async () => {
      const data = await readFewo();
      const current = data.apartments.find((a) => a.id === id);
      if (!current) return null;
      const { aufbettungFee } = current.pricing;
      current.pricing = {
        perNight: Number(pricing.perNight),
        kinderbettFee: Number(pricing.kinderbettFee) || 0,
        // Whether there is an Aufbettung at all is set in data/fewo.json, only its price is editable.
        aufbettungFee: aufbettungFee && (Number(pricing.aufbettungFee) || aufbettungFee),
        cleaningFee: Number(pricing.cleaningFee) || 0,
      };
      current.discounts = {
        threeNights: Number(discounts.threeNights) || 0,
        sevenNights: Number(discounts.sevenNights) || 0,
      };
      await writeFewo(data);
      return current;
    });
    if (!apartment) return errorResponse(404, "Nicht gefunden");
    revalidatePath("/", "layout");
    return NextResponse.json(apartment);
  } catch (e) {
    return serverError(e);
  }
}
