import { formatGermanDate, formatTimestamp, getClosedDayReason, isDateKey, timeInBerlin, todayInBerlin } from "@/lib/dates";
import type { MailSender } from "@/lib/mailer";

const TIME_RE = /^\d{2}:[0-5]\d$/;
const PERSONS_RE = /^(1 Person|[2-8] Personen|Mehr als 8 \(bitte Nachricht hinterlassen\))$/;

const FIRST_SLOT = "09:00";
const LAST_SLOT = "16:00";

export type Reservation = {
  name: string;
  contact: string;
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
  const contact = text(raw.contact).trim();
  const date = text(raw.date).trim();
  const time = text(raw.time).trim();
  const persons = text(raw.persons).trim();
  const message = text(raw.message).trim();

  if (!name) {
    return { ok: false, error: "Bitte einen Namen angeben." };
  }
  if (!contact) {
    return { ok: false, error: "Bitte Telefon oder E-Mail angeben." };
  }
  if (name.length > 100 || contact.length > 100 || message.length > 500) {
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

  return { ok: true, data: { name, contact, date, time, persons, message } };
}

export function buildCafeNotification(data: Reservation): { subject: string; text: string } {
  const text = [
    "Neue Tischreservierung",
    "",
    `Name:      ${data.name}`,
    `Kontakt:   ${data.contact}`,
    `Datum:     ${formatGermanDate(data.date)}`,
    `Uhrzeit:   ${data.time} Uhr`,
    `Personen:  ${data.persons}`,
    data.message ? `Nachricht: ${data.message}` : "",
    "",
    `Eingegangen: ${formatTimestamp(new Date())}`,
  ]
    .filter((line, index, all) => line !== "" || all[index - 1] !== "")
    .join("\n");

  const shortDate = formatGermanDate(data.date).split(", ")[1];

  return {
    subject: `Tischreservierung: ${data.name} · ${shortDate} ${data.time} Uhr`,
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
      subject: cafeMail.subject,
      text: cafeMail.text,
    });
  } catch (error) {
    console.error("Reservation mail to the cafe failed", error);
    return { status: 500, body: { error: "Anfrage konnte nicht gesendet werden" } };
  }

  return { status: 200, body: { ok: true } };
}
