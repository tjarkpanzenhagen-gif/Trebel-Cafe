import { readStore, writeStore } from "@/lib/store";

export type BookingStatus = "pending" | "confirmed" | "cancelled";

export type Booking = {
  id: string;
  apartmentId: string;
  apartmentName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  name: string;
  email: string;
  phone: string;
  persons: number;
  extras: { kinderbett: boolean; aufbettung: boolean };
  message: string;
  estimatedTotal: number;
  status: BookingStatus;
  createdAt: string;
};

export type BookingsData = {
  bookings: Booking[];
};

export async function readBookings(): Promise<BookingsData> {
  const data = await readStore<BookingsData>("bookings");
  return {
    bookings: (data?.bookings ?? []).map((b) => ({
      ...b,
      extras: b.extras ?? { kinderbett: false, aufbettung: false },
    })),
  };
}

export async function writeBookings(data: BookingsData): Promise<void> {
  await writeStore("bookings", data);
}

function isActive(booking: Booking): boolean {
  return booking.status === "pending" || booking.status === "confirmed";
}

export function overlaps(booking: Booking, checkIn: string, checkOut: string): boolean {
  return isActive(booking) && booking.checkIn < checkOut && booking.checkOut > checkIn;
}

export function getBookedDatesForApartment(bookings: Booking[], apartmentId: string): string[] {
  const dates = new Set<string>();
  for (const b of bookings) {
    if (b.apartmentId !== apartmentId || !isActive(b)) continue;
    const end = new Date(b.checkOut + "T00:00:00Z");
    for (const d = new Date(b.checkIn + "T00:00:00Z"); d < end; d.setUTCDate(d.getUTCDate() + 1)) {
      dates.add(d.toISOString().slice(0, 10));
    }
  }
  return Array.from(dates);
}
