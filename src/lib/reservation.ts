import { contact } from "@/lib/content";
import { formatGermanDate, formatTimestamp, getClosedDayReason, isDateKey, timeInBerlin, todayInBerlin } from "@/lib/dates";
import { greeting, type MailSender } from "@/lib/mailer";

const TIME_RE = /^\d{2}:[0-5]\d$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const PERSONS_RE = /^(1 Person|[2-8] Personen|Mehr als 8 \(bitte Nachricht hinterlassen\))$/;

const FIRST_SLOT = "09:00";
const LAST_SLOT = "16:00";

export type Reservation = {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  persons: string;
  message: string;
};

export type ReservationValidation =
  | { ok: true; data: Reservation }
  | { ok: false; error: string };

export function validateReservation(payload: unknown): ReservationValidation {
  if (typeof payload !== "object" || payload === null) {
    return { ok: false, error: "Fehlende Pflichtfelder" };
  }

  const raw = payload as Record<string, unknown>;
  const text = (value: unknown) => (typeof value === "string" ? value : "");

  const name = text(raw.name).trim().replace(/\s+/g, " ");
  const email = text(raw.email).trim().toLowerCase();
  const phone = text(raw.phone).trim();
  const date = text(raw.date).trim();
  const time = text(raw.time).trim();
  const persons = text(raw.persons).trim();
  const message = text(raw.message).trim();

  if (!name) {
    return { ok: false, error: "Bitte einen Namen angeben." };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "Bitte eine gültige E-Mail-Adresse angeben." };
  }
  if (name.length > 100 || email.length > 100 || phone.length > 100 || message.length > 500) {
    return { ok: false, error: "Eingabe zu lang" };
  }
  if (!isDateKey(date)) {
    return { ok: false, error: "Ungültiges Datum" };
  }
  if (date < todayInBerlin()) {
    return { ok: false, error: "Das Datum liegt in der Vergangenheit" };
  }
  const closedReason = getClosedDayReason(date);
  if (closedReason) {
    return { ok: false, error: closedReason };
  }
  if (!TIME_RE.test(time) || time < FIRST_SLOT || time > LAST_SLOT) {
    return { ok: false, error: "Ungültige Uhrzeit" };
  }
  if (date === todayInBerlin() && time <= timeInBerlin()) {
    return { ok: false, error: "Diese Uhrzeit ist heute schon vorbei" };
  }
  if (!PERSONS_RE.test(persons)) {
    return { ok: false, error: "Ungültige Personenzahl" };
  }

  return { ok: true, data: { name, email, phone, date, time, persons, message } };
}

export function buildCafeNotification(data: Reservation): { subject: string; text: string } {
  const text = [
    "Neue Tischreservierung",
    "",
    `Name:      ${data.name}`,
    `E-Mail:    ${data.email}`,
    `Telefon:   ${data.phone || "nicht angegeben"}`,
    `Datum:     ${formatGermanDate(data.date)}`,
    `Uhrzeit:   ${data.time} Uhr`,
    `Personen:  ${data.persons}`,
    data.message ? `Nachricht: ${data.message}` : "",
    "",
    `Eingegangen: ${formatTimestamp(new Date())}`,
    "",
    "Der Gast hat automatisch eine Eingangsbestätigung erhalten.",
    "Die verbindliche Zusage schickt ihr wie gewohnt selbst.",
  ]
    .filter((line, index, all) => line !== "" || all[index - 1] !== "")
    .join("\n");

  const shortDate = formatGermanDate(data.date).split(", ")[1];

  return {
    subject: `Tischreservierung: ${data.name} · ${shortDate} ${data.time} Uhr`,
    text,
  };
}

export function buildGuestAcknowledgement(
  data: Reservation
): { to: string; subject: string; text: string } {
  const text = [
    greeting(data.name),
    "",
    "vielen Dank für Ihre Anfrage. Sie ist bei uns eingegangen und wir",
    "melden uns persönlich bei Ihnen, sobald wir den Tisch eingeplant haben.",
    "",
    "Ihre Anfrage im Überblick:",
    "─────────────────────────────────────",
    `Datum:    ${formatGermanDate(data.date)}`,
    `Uhrzeit:  ${data.time} Uhr`,
    `Personen: ${data.persons}`,
    "─────────────────────────────────────",
    "",
    "Diese E-Mail ist eine automatische Eingangsbestätigung und noch",
    "keine Zusage für den Tisch. Die bekommen Sie von uns persönlich.",
    "",
    "Falls sich etwas ändert, erreichen Sie uns unter:",
    contact.email,
    contact.phone,
    "",
    "Herzliche Grüße",
    "Ihr Trebel Café Tribsees",
  ]
    .filter((line, index, all) => line !== "" || all[index - 1] !== "")
    .join("\n");

  return {
    to: data.email,
    subject: `Ihre Reservierungsanfrage im Trebel Café · ${formatGermanDate(data.date).split(", ")[1]}`,
    text,
  };
}

export type ReservationResult = {
  status: number;
  body: { ok: true } | { error: string };
};

export async function handleReservation(
  payload: unknown,
  sendMail: MailSender,
  config: { from: string; cafeAddress: string }
): Promise<ReservationResult> {
  const validation = validateReservation(payload);
  if (!validation.ok) {
    return { status: 400, body: { error: validation.error } };
  }
  const data = validation.data;

  const cafeMail = buildCafeNotification(data);
  try {
    await sendMail({
      from: config.from,
      to: config.cafeAddress,
      replyTo: data.email,
      subject: cafeMail.subject,
      text: cafeMail.text,
    });
  } catch (error) {
    console.error("Reservation mail to the cafe failed", error);
    return { status: 500, body: { error: "Anfrage konnte nicht gesendet werden" } };
  }

  const guestMail = buildGuestAcknowledgement(data);
  try {
    await sendMail({
      from: config.from,
      to: guestMail.to,
      replyTo: config.cafeAddress,
      subject: guestMail.subject,
      text: guestMail.text,
    });
  } catch (error) {
    // The cafe already has the request — a failed acknowledgement must not
    // make the guest believe the reservation did not arrive.
    console.error("Reservation acknowledgement failed", error);
  }

  return { status: 200, body: { ok: true } };
}
