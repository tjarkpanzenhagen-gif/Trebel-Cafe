"use client";

import { useState, useMemo, useEffect, useSyncExternalStore } from "react";
import { DayPicker } from "react-day-picker";
import { de } from "react-day-picker/locale/de";
import "react-day-picker/style.css";
import { formatGermanDate, localDateKey, nightsBetween, todayInBerlin } from "@/lib/dates";
import { centerInView } from "@/lib/center-in-view";
import type { ApartmentPricing, ApartmentDiscounts } from "@/lib/fewo-utils";
import { calculatePrice, isAufbettungRequired, MAX_NIGHTS } from "@/lib/fewo-utils";

type Props = {
  apartmentName: string;
  apartmentId: string;
  maxPersons: number;
  pricing: ApartmentPricing;
  discounts: ApartmentDiscounts;
  blockedDates: string[];
  bookedDates: string[];
  renderedOn: string;
};

const noSubscription = () => () => {};

function atMidnight(dateKey: string): Date {
  return new Date(dateKey + "T00:00:00");
}

export default function BookingForm({
  apartmentName,
  apartmentId,
  maxPersons,
  pricing,
  discounts,
  blockedDates,
  bookedDates,
  renderedOn,
}: Props) {
  // The page is rendered ahead of time: start with its date, then switch to the current one.
  const today = useSyncExternalStore(noSubscription, todayInBerlin, () => renderedOn);
  const showAufbettung = pricing.aufbettungFee > 0;

  const [range, setRange] = useState<{ from: Date | undefined; to: Date | undefined }>({
    from: undefined,
    to: undefined,
  });
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [persons, setPersons] = useState(1);
  const [extras, setExtras] = useState({ kinderbett: false, aufbettung: false });
  const [kinderbettStatus, setKinderbettStatus] = useState<{
    available: boolean;
    nextAvailableDate?: string;
  } | null>(null);
  const [kinderbettLoading, setKinderbettLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const aufbettungRequired = isAufbettungRequired(persons, pricing);
  const effectiveExtras = { ...extras, aufbettung: extras.aufbettung || aufbettungRequired };
  const personsMax = maxPersons + (extras.kinderbett ? 1 : 0);

  const checkIn = range.from ? localDateKey(range.from) : "";
  const checkOut = range.to ? localDateKey(range.to) : "";
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;

  useEffect(() => {
    if (!extras.kinderbett || !checkIn || !checkOut) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setKinderbettStatus(null);
      setKinderbettLoading(false);
      return;
    }
    let cancelled = false;
    setKinderbettLoading(true);
    setKinderbettStatus(null);
    fetch(`/api/fewo/kinderbett-availability?checkIn=${checkIn}&checkOut=${checkOut}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled) { setKinderbettStatus(data); setKinderbettLoading(false); }
      })
      .catch(() => {
        if (!cancelled) { setKinderbettStatus(null); setKinderbettLoading(false); }
      });
    return () => { cancelled = true; };
  }, [extras.kinderbett, checkIn, checkOut]);

  const calendar = useMemo(
    () => ({
      booked: bookedDates.map(atMidnight),
      blocked: blockedDates.map(atMidnight),
      blockedKeys: new Set(blockedDates),
      unavailableKeys: [...new Set([...blockedDates, ...bookedDates])].sort(),
    }),
    [blockedDates, bookedDates]
  );

  function hasUnavailableNight(from: string, to: string): boolean {
    return calendar.unavailableKeys.some((day) => day >= from && day < to);
  }

  // A day that is taken because another stay starts on it is still a valid checkout day
  // (checkout until 10:00, check-in from 14:00), as long as every night before it is free.
  // Clicking the current checkout day again would make it the new arrival day.
  function isDateDisabled(date: Date): boolean {
    const day = localDateKey(date);
    if (day < today || calendar.blockedKeys.has(day)) return true;
    if (!calendar.unavailableKeys.includes(day)) return false;
    const isChoosingCheckout = checkIn && day > checkIn && day !== checkOut;
    return !isChoosingCheckout || hasUnavailableNight(checkIn, day);
  }

  const rangeError =
    nights > MAX_NIGHTS
      ? `Bitte höchstens ${MAX_NIGHTS} Nächte anfragen.`
      : nights > 0 && hasUnavailableNight(checkIn, checkOut)
      ? "Der gewählte Zeitraum enthält gesperrte oder gebuchte Tage."
      : "";

  const kinderbettError =
    extras.kinderbett && kinderbettStatus && !kinderbettStatus.available
      ? `Kinderbett bereits vergeben${kinderbettStatus.nextAvailableDate ? `, wieder verfügbar ab ${formatGermanDate(kinderbettStatus.nextAvailableDate)}` : ""}.`
      : "";

  const priceCalc = nights > 0 ? calculatePrice(nights, effectiveExtras, pricing, discounts) : null;

  const canSubmit =
    nights > 0 &&
    Number.isInteger(persons) &&
    persons >= 1 &&
    persons <= personsMax &&
    name.trim() &&
    email.trim() &&
    phone.trim() &&
    !rangeError &&
    !kinderbettError &&
    !kinderbettLoading &&
    !submitting;

  async function handleSubmit(e: React.MouseEvent) {
    e.preventDefault();
    if (!canSubmit || !priceCalc) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/fewo/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          apartmentId,
          checkIn,
          checkOut,
          name,
          email,
          phone,
          persons,
          extras: effectiveExtras,
          message,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setSubmitError((err as { error?: string }).error ?? "Anfrage konnte nicht gespeichert werden.");
        setSubmitting(false);
        return;
      }
    } catch {
      setSubmitError("Netzwerkfehler. Bitte versuche es erneut.");
      setSubmitting(false);
      return;
    }
    setSubmitting(false);
    setSubmitted(true);

    const extraLines = [
      effectiveExtras.kinderbett ? "Kinderbett: Ja" : "",
      effectiveExtras.aufbettung ? "Aufbettung: Ja" : "",
    ].filter(Boolean).join("\n");

    const body = [
      `Ferienwohnung: ${apartmentName} (${apartmentId})`,
      `Anreise: ${checkIn}`,
      `Abreise: ${checkOut}`,
      `Nächte: ${nights}`,
      ``,
      `Name: ${name}`,
      `E-Mail: ${email}`,
      `Telefon: ${phone}`,
      `Personen: ${persons}`,
      extraLines,
      ``,
      `Geschätzter Gesamtpreis: ${priceCalc.total.toFixed(2)} €`,
      priceCalc.discountPercent > 0
        ? `(inkl. ${priceCalc.discountPercent}% Rabatt für ${nights} Nächte)`
        : "",
      ``,
      `Nachricht: ${message || "–"}`,
    ].join("\n");

    window.location.assign(`mailto:trebelcafe@gmx.de?subject=Buchungsanfrage: ${encodeURIComponent(apartmentName)}&body=${encodeURIComponent(body)}`);
  }

  if (submitted) {
    return (
      <div ref={centerInView} role="status" className="text-center py-10 space-y-4">
        <div className="w-12 h-12 rounded-full bg-sage/20 flex items-center justify-center mx-auto">
          <span className="text-2xl">✓</span>
        </div>
        <h2 className="font-playfair text-xl text-espresso">Anfrage gespeichert</h2>
        <p className="font-dm text-sm text-espresso/70 max-w-xs mx-auto">
          Ihre Anfrage wurde gespeichert und Ihr E-Mail-Programm geöffnet. Wir melden uns schnellstmöglich.
        </p>
      </div>
    );
  }

  const inputClass =
    "w-full border border-sand rounded-lg px-3 py-2.5 font-dm text-sm text-espresso focus:outline-none focus:border-terracotta focus-visible:ring-2 focus-visible:ring-terracotta transition-colors bg-paper/70";

  return (
    <div className="space-y-4">
      <h2 className="font-playfair text-xl text-espresso">Buchungsanfrage</h2>

      {/* Range calendar */}
      <div className="booking-cal border border-sand rounded-xl bg-paper card-warm">
        <style>{`
          .booking-cal .rdp-root {
            --rdp-accent-color: var(--color-espresso);
            --rdp-accent-background-color: rgba(44,24,16,0.08);
            --rdp-today-color: var(--color-terracotta);
            --rdp-selected-border: none;
            --rdp-range_start-background: var(--color-espresso);
            --rdp-range_end-background: var(--color-espresso);
            --rdp-range_middle-background: rgba(44,24,16,0.08);
            --rdp-range_middle-color: var(--color-espresso);
            --rdp-day_button-border-radius: 6px;
            margin: 0;
            width: 100%;
            padding: 0 8px;
          }
          .booking-cal .rdp-month { width: 100%; }
          .booking-cal .rdp-month_caption {
            font-family: var(--font-playfair, serif);
            color: var(--color-espresso);
            font-size: 0.95rem;
            padding: 10px 4px 4px;
          }
          .booking-cal .rdp-day { font-family: var(--font-dm-sans, sans-serif); font-size: 12px; }
          .booking-cal .day-booked .rdp-day_button {
            background-color: var(--color-terracotta) !important;
            color: white !important;
            border: none !important;
            border-radius: 6px;
            cursor: not-allowed;
          }
          .booking-cal .day-booked { opacity: 1 !important; }
          .booking-cal .day-blocked { opacity: 1 !important; position: relative; }
          .booking-cal .day-blocked .rdp-day_button {
            background-color: #EAD9BE !important;
            color: #8A7460 !important;
            border: none !important;
            border-radius: 6px;
            cursor: not-allowed;
            position: relative;
            overflow: hidden;
          }
          .booking-cal .day-blocked .rdp-day_button::after {
            content: '';
            position: absolute;
            inset: 0;
            background: repeating-linear-gradient(
              135deg,
              transparent,
              transparent 3px,
              rgba(156,136,128,0.35) 3px,
              rgba(156,136,128,0.35) 4px
            );
            border-radius: 6px;
          }
          .booking-cal .rdp-range_start .rdp-day_button,
          .booking-cal .rdp-range_end .rdp-day_button {
            background-color: var(--color-espresso) !important;
            color: #F3E4C8 !important;
            border-radius: 6px !important;
          }
          .booking-cal .rdp-range_middle .rdp-day_button {
            background-color: rgba(44,24,16,0.12) !important;
            color: var(--color-espresso) !important;
            border-radius: 0 !important;
          }
          .booking-cal .rdp-range_start { border-radius: 6px 0 0 6px; }
          .booking-cal .rdp-range_end { border-radius: 0 6px 6px 0; }
        `}</style>
        <DayPicker
          key={today}
          today={atMidnight(today)}
          mode="range"
          locale={de}
          selected={range.from ? { from: range.from, to: range.to } : undefined}
          onSelect={(r) => setRange({ from: r?.from, to: r?.to })}
          modifiers={{ booked: calendar.booked, blocked: calendar.blocked }}
          modifiersClassNames={{ booked: "day-booked", blocked: "day-blocked" }}
          disabled={isDateDisabled}
          startMonth={atMidnight(today)}
          numberOfMonths={1}
        />
        <div className="flex flex-wrap gap-4 px-4 pb-3 pt-1 border-t border-sand/50">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-terracotta" />
            <span className="font-dm text-xs text-espresso/70">Gebucht</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-sm"
              style={{
                background: "repeating-linear-gradient(135deg, #EAD9BE, #EAD9BE 3px, rgba(156,136,128,0.5) 3px, rgba(156,136,128,0.5) 4px)",
              }}
            />
            <span className="font-dm text-xs text-espresso/70">Gesperrt</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-espresso" />
            <span className="font-dm text-xs text-espresso/70">Ausgewählt</span>
          </div>
        </div>
      </div>

      {/* Selected range display */}
      {(range.from || range.to) && (
        <div className="flex items-center gap-2 bg-espresso/5 rounded-lg px-3 py-2">
          <span className="font-dm text-xs text-espresso/70 uppercase tracking-wider">Zeitraum</span>
          <span className="font-dm text-sm text-espresso ml-auto">
            {range.from ? range.from.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "–"}
            {" → "}
            {range.to ? range.to.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }) : "?"}
          </span>
          {nights > 0 && (
            <span className="font-dm text-xs text-espresso/70">{nights} {nights === 1 ? "Nacht" : "Nächte"}</span>
          )}
          <button
            type="button"
            aria-label="Zeitraum löschen"
            onClick={() => setRange({ from: undefined, to: undefined })}
            className="font-dm text-xs text-espresso/70 hover:text-espresso transition-colors ml-1"
          >
            ✕
          </button>
        </div>
      )}

      {rangeError && (
        <p role="alert" className="font-dm text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2">{rangeError}</p>
      )}

      <div>
        <label htmlFor="buchung-name" className="block font-dm text-xs text-espresso/70 mb-1.5 uppercase tracking-wider">Name *</label>
        <input id="buchung-name" autoComplete="name" type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="buchung-email" className="block font-dm text-xs text-espresso/70 mb-1.5 uppercase tracking-wider">E-Mail *</label>
          <input id="buchung-email" autoComplete="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="buchung-telefon" className="block font-dm text-xs text-espresso/70 mb-1.5 uppercase tracking-wider">Telefon *</label>
          <input id="buchung-telefon" autoComplete="tel" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="buchung-personen" className="block font-dm text-xs text-espresso/70 mb-1.5 uppercase tracking-wider">
          Personen
          <span className="ml-1 normal-case font-dm text-espresso/70">
            (max. {personsMax})
          </span>
        </label>
        <input
          id="buchung-personen"
          type="number"
          min={1}
          max={personsMax}
          value={persons}
          onChange={(e) => setPersons(Number(e.target.value))}
          className={inputClass}
        />
      </div>

      {/* Extras */}
      <div className="space-y-2">
        <p className="font-dm text-xs text-espresso/70 uppercase tracking-wider">Extras (optional)</p>
        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={extras.kinderbett}
            onChange={(e) => setExtras((prev) => ({ ...prev, kinderbett: e.target.checked }))}
            className="w-4 h-4 accent-terracotta"
          />
          <span className="font-dm text-sm text-espresso group-hover:text-terracotta transition-colors">
            Kinderbett (+{pricing.kinderbettFee} €)
          </span>
        </label>
        {kinderbettLoading && (
          <p className="font-dm text-xs text-espresso/70 ml-7">Verfügbarkeit wird geprüft…</p>
        )}
        {kinderbettError && !kinderbettLoading && (
          <p role="alert" className="font-dm text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 ml-7">
            {kinderbettError}
          </p>
        )}
        {showAufbettung && (
          <>
            <label className={`flex items-center gap-3 group ${aufbettungRequired ? "cursor-default" : "cursor-pointer"}`}>
              <input
                type="checkbox"
                checked={effectiveExtras.aufbettung}
                disabled={aufbettungRequired}
                aria-describedby={aufbettungRequired ? "aufbettung-auto-hint" : undefined}
                onChange={(e) => setExtras((prev) => ({ ...prev, aufbettung: e.target.checked }))}
                className="w-4 h-4 accent-terracotta"
              />
              <span className={`font-dm text-sm text-espresso ${aufbettungRequired ? "" : "group-hover:text-terracotta"} transition-colors`}>
                Aufbettung (+{pricing.aufbettungFee} €)
              </span>
            </label>
            {aufbettungRequired && (
              <p id="aufbettung-auto-hint" className="font-dm text-xs text-espresso/70 ml-7">
                Ab 3 Personen ist die Aufbettung automatisch enthalten.
              </p>
            )}
          </>
        )}
      </div>

      <div>
        <label htmlFor="buchung-nachricht" className="block font-dm text-xs text-espresso/70 mb-1.5 uppercase tracking-wider">Nachricht</label>
        <textarea
          id="buchung-nachricht"
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="w-full border border-sand rounded-lg px-3 py-2.5 font-dm text-sm text-espresso focus:outline-none focus:border-terracotta focus-visible:ring-2 focus-visible:ring-terracotta transition-colors resize-none bg-paper/70"
        />
      </div>

      {priceCalc && !rangeError && (
        <div className="bg-espresso/5 rounded-xl p-4 space-y-2 border border-sand">
          <p className="font-dm text-xs text-espresso/70 uppercase tracking-wider mb-2">Preisübersicht</p>
          <div className="flex justify-between">
            <span className="font-dm text-sm text-espresso">{nights} {nights === 1 ? "Nacht" : "Nächte"} × {pricing.perNight} €</span>
            <span className="font-dm text-sm text-espresso">{priceCalc.nightsTotal.toFixed(2)} €</span>
          </div>
          {priceCalc.discountPercent > 0 ? (
            <div className="flex justify-between">
              <span className="font-dm text-sm text-sage">Rabatt ({priceCalc.discountPercent}%)</span>
              <span className="font-dm text-sm text-sage">−{priceCalc.discountAmount.toFixed(2)} €</span>
            </div>
          ) : (
            <div className="flex justify-between">
              <span className="font-dm text-sm text-espresso/70">
                Rabatt
                {nights < 3
                  ? ` (ab 3 Nächten: ${discounts.threeNights}%)`
                  : nights < 7
                  ? ` (ab 7 Nächten: ${discounts.sevenNights}%)`
                  : ""}
              </span>
              <span className="font-dm text-sm text-espresso/70">–</span>
            </div>
          )}
          {priceCalc.extrasTotal > 0 && (
            <div className="flex justify-between">
              <span className="font-dm text-sm text-espresso/70">
                Extras ({[effectiveExtras.kinderbett && "Kinderbett", effectiveExtras.aufbettung && "Aufbettung"].filter(Boolean).join(", ")})
              </span>
              <span className="font-dm text-sm text-espresso">{priceCalc.extrasTotal.toFixed(2)} €</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="font-dm text-sm text-espresso/70">Endreinigung</span>
            <span className="font-dm text-sm text-espresso">{pricing.cleaningFee.toFixed(2)} €</span>
          </div>
          <div className="border-t border-sand pt-2 flex justify-between">
            <span className="font-playfair text-base text-espresso font-semibold">Gesamt (ca.)</span>
            <span className="font-playfair text-terracotta text-base font-semibold">{priceCalc.total.toFixed(2)} €</span>
          </div>
        </div>
      )}

      {submitError && (
        <p role="alert" className="font-dm text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2">{submitError}</p>
      )}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className={`w-full text-center px-6 py-3 rounded-full font-dm text-sm font-medium transition-all duration-300 ${
          canSubmit
            ? "bg-terracotta text-white hover:bg-ember-deep hover:shadow-md cursor-pointer"
            : "bg-sand text-espresso/70 cursor-not-allowed"
        }`}
      >
        {submitting ? "Wird gesendet…" : "Anfrage senden"}
      </button>
      <p className="font-dm text-xs text-espresso/70 text-center">
        Öffnet Ihr E-Mail-Programm zur Bestätigung. Wir melden uns schnellstmöglich.
      </p>
    </div>
  );
}
