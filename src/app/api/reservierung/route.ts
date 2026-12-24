import { NextRequest, NextResponse } from "next/server";
import { errorResponse, serverError } from "@/lib/api";
import { createMailer } from "@/lib/mailer";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { handleReservation } from "@/lib/reservation";

export async function POST(request: NextRequest) {
  try {
    if (!rateLimit(`reservierung:${clientIp(request)}`, 5, 10 * 60 * 1000)) {
      return errorResponse(429, "Zu viele Anfragen. Bitte später erneut versuchen.");
    }
    const mailer = await createMailer();
    if (!mailer) return errorResponse(500, "E-Mail nicht konfiguriert");

    const { status, body } = await handleReservation(await request.json(), mailer.send, mailer);
    return NextResponse.json(body, { status });
  } catch (e) {
    return serverError(e, "Anfrage konnte nicht gesendet werden");
  }
}
