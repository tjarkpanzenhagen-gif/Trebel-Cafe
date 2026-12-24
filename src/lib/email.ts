import type { Booking } from "@/lib/bookings-store";
import { contact, SITE_URL } from "@/lib/content";
import { formatGermanDate, formatTimestamp } from "@/lib/dates";
import { createMailer, greeting, type OutgoingMail } from "@/lib/mailer";

const LINE = "─────────────────────────────────────";

type Draft = Omit<OutgoingMail, "from" | "to"> & { to?: string };

// A failed mail must never undo the stored booking, so callers get false instead of an exception.
async function deliver(compose: () => Draft): Promise<boolean> {
  try {
    const mailer = await createMailer();
    if (!mailer) {
      console.error("Booking mail not sent: SMTP is not configured");
      return false;
    }
    await mailer.send({ to: mailer.cafeAddress, ...compose(), from: mailer.from });
    return true;
  } catch (error) {
    console.error("Booking mail not sent", error);
    return false;
  }
}

function extrasLabel({ extras }: Booking): string {
  return [extras.kinderbett && "Kinderbett", extras.aufbettung && "Aufbettung"].filter(Boolean).join(", ") || "keine";
}

export function sendBookingNotification(booking: Booking): Promise<boolean> {
  return deliver(() => ({
    replyTo: booking.email,
    subject: `Neue Anfrage: ${booking.apartmentName} · ${formatGermanDate(booking.checkIn)}`,
    text: [
      `Neue Buchungsanfrage: ${booking.apartmentName}`,
      "",
      `Name:      ${booking.name}`,
      `E-Mail:    ${booking.email}`,
      `Telefon:   ${booking.phone}`,
      `Anreise:   ${formatGermanDate(booking.checkIn)}`,
      `Abreise:   ${formatGermanDate(booking.checkOut)}`,
      `Nächte:    ${booking.nights}`,
      `Personen:  ${booking.persons}`,
      `Extras:    ${extrasLabel(booking)}`,
      `Gesamt:    ${booking.estimatedTotal.toFixed(2)} €`,
      ...(booking.message ? ["", `Nachricht: ${booking.message}`] : []),
      "",
      `Buchungs-ID: ${booking.id}`,
      `Eingegangen: ${formatTimestamp(new Date(booking.createdAt))}`,
      "",
      LINE,
      "Bitte Anfrage im Admin-Panel bestätigen oder ablehnen:",
      `${SITE_URL}/admin`,
      LINE,
    ].join("\n"),
  }));
}

export function sendBookingConfirmation(booking: Booking): Promise<boolean> {
  return deliver(() => ({
    to: booking.email,
    subject: `Buchungsbestätigung: ${booking.apartmentName} · ${formatGermanDate(booking.checkIn)}`,
    text: [
      greeting(booking.name),
      "",
      "wir freuen uns, Ihre Buchungsanfrage bestätigen zu können!",
      "",
      "Ihre Buchungsdetails:",
      LINE,
      `Unterkunft: ${booking.apartmentName}`,
      `Anreise:    ${formatGermanDate(booking.checkIn)}`,
      `Abreise:    ${formatGermanDate(booking.checkOut)}`,
      `Nächte:     ${booking.nights}`,
      `Personen:   ${booking.persons}`,
      `Extras:     ${extrasLabel(booking)}`,
      `Gesamtpreis (ca.): ${booking.estimatedTotal.toFixed(2)} €`,
      LINE,
      "",
      "Damit Sie entspannt planen können, hier noch das Wichtigste:",
      "",
      "Anreise:  ab 14 Uhr",
      "Abreise:  bis 10 Uhr",
      "Hunde:    gerne auf Anfrage",
      "Zahlung:  vor Ort bei Anreise, bar oder mit Karte",
      "",
      "Bei Fragen erreichen Sie uns unter:",
      contact.email,
      contact.phone,
      "",
      "Wir freuen uns auf Ihren Besuch!",
      "",
      "Herzliche Grüße",
      "Ihr Trebel Café Tribsees",
    ].join("\n"),
  }));
}

export function sendBookingCancellation(booking: Booking, wasConfirmed: boolean): Promise<boolean> {
  return deliver(() => ({
    to: booking.email,
    subject: `${wasConfirmed ? "Stornierung Ihrer Buchung" : "Ihre Anfrage"}: ${booking.apartmentName} · ${formatGermanDate(booking.checkIn)}`,
    text: [
      greeting(booking.name),
      "",
      ...(wasConfirmed
        ? ["leider müssen wir Ihnen mitteilen, dass wir Ihre bereits bestätigte", "Buchung für die folgende Unterkunft stornieren müssen:"]
        : ["leider müssen wir Ihnen mitteilen, dass wir Ihre Buchungsanfrage", "für die folgende Unterkunft nicht annehmen können:"]),
      "",
      `Unterkunft: ${booking.apartmentName}`,
      `Anreise:    ${formatGermanDate(booking.checkIn)}`,
      `Abreise:    ${formatGermanDate(booking.checkOut)}`,
      "",
      "Falls Sie Fragen haben oder einen alternativen Termin finden möchten,",
      "erreichen Sie uns gerne unter:",
      contact.email,
      contact.phone,
      "",
      "Wir hoffen, Sie bald bei uns begrüßen zu dürfen.",
      "",
      "Herzliche Grüße",
      "Ihr Trebel Café Tribsees",
    ].join("\n"),
  }));
}
