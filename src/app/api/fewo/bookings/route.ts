import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse, serverError, unauthorized } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";
import { overlaps, readBookings, writeBookings, type Booking } from "@/lib/bookings-store";
import { isDateKey, nightsBetween, todayInBerlin } from "@/lib/dates";
import { sendBookingNotification } from "@/lib/email";
import { readFewo } from "@/lib/fewo-store";
import { calculatePrice, isAufbettungRequired, MAX_NIGHTS } from "@/lib/fewo-utils";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { withStoreLock } from "@/lib/store";

export async function GET(request: NextRequest) {
  if (!isAuthenticated(request)) return unauthorized();
  try {
    return NextResponse.json(await readBookings());
  } catch (e) {
    return serverError(e);
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    if (!rateLimit(`booking:${clientIp(request)}`, 5, 10 * 60 * 1000)) {
      return errorResponse(429, "Zu viele Anfragen. Bitte später erneut versuchen.");
    }

    const body = await request.json();
    const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
    const { checkIn, checkOut } = body;
    const name = text(body.name).replace(/\s+/g, " ");
    const email = text(body.email);
    const phone = text(body.phone);
    const message = text(body.message);

    if (!body.apartmentId || !checkIn || !checkOut || !name || !email || !phone) {
      return errorResponse(400, "Fehlende Pflichtfelder");
    }
    if (!EMAIL_RE.test(email)) return errorResponse(400, "Ungültige E-Mail-Adresse");
    if (name.length > 100 || email.length > 200 || phone.length > 50 || message.length > 1000) {
      return errorResponse(400, "Eingabe zu lang");
    }
    if (!isDateKey(checkIn) || !isDateKey(checkOut)) return errorResponse(400, "Ungültiges Datumsformat");
    if (checkIn >= checkOut) return errorResponse(400, "Abreisedatum muss nach Anreisedatum liegen");
    if (checkIn < todayInBerlin()) return errorResponse(400, "Anreisedatum liegt in der Vergangenheit");
    const nights = nightsBetween(checkIn, checkOut);
    if (nights > MAX_NIGHTS) return errorResponse(400, `Bitte höchstens ${MAX_NIGHTS} Nächte anfragen`);

    const fewo = await readFewo();
    const apartment = fewo.apartments.find((a) => a.id === body.apartmentId);
    if (!apartment) return errorResponse(404, "Ferienwohnung nicht gefunden");

    const isBlocked = [...fewo.globalBlockedDates, ...apartment.blockedDates].some(
      (day) => day >= checkIn && day < checkOut
    );
    if (isBlocked) return errorResponse(409, "Der Zeitraum enthält gesperrte Tage");

    const kinderbett = Boolean(body.extras?.kinderbett);
    const maxPersons = apartment.maxPersons + (kinderbett ? 1 : 0);
    const persons = Math.max(1, Math.min(maxPersons, Math.round(Number(body.persons) || 1)));
    const extras = {
      kinderbett,
      aufbettung: Boolean(body.extras?.aufbettung) || isAufbettungRequired(persons, apartment.pricing),
    };

    const booking: Booking = {
      id: randomUUID(),
      apartmentId: apartment.id,
      apartmentName: apartment.name,
      checkIn,
      checkOut,
      nights,
      name,
      email,
      phone,
      persons,
      extras,
      message,
      estimatedTotal: calculatePrice(nights, extras, apartment.pricing, apartment.discounts).total,
      status: "pending",
      createdAt: new Date().toISOString(),
    };

    const conflict = await withStoreLock("bookings", async () => {
      const data = await readBookings();
      const parallel = data.bookings.filter((b) => overlaps(b, checkIn, checkOut));
      if (parallel.some((b) => b.apartmentId === apartment.id)) {
        return errorResponse(409, "Der Zeitraum ist bereits belegt");
      }
      // Only one Kinderbett exists across both apartments
      if (kinderbett && parallel.some((b) => b.extras.kinderbett)) {
        return errorResponse(409, "Das Kinderbett ist im gewählten Zeitraum bereits vergeben");
      }
      data.bookings.push(booking);
      await writeBookings(data);
      return null;
    });
    if (conflict) return conflict;

    revalidatePath("/", "layout");
    await sendBookingNotification(booking);
    return NextResponse.json(booking, { status: 201 });
  } catch (e) {
    return serverError(e, "Buchung konnte nicht gespeichert werden");
  }
}
