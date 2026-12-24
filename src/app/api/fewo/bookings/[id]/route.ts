import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse, serverError, unauthorized } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";
import { readBookings, writeBookings, type BookingStatus } from "@/lib/bookings-store";
import { sendBookingCancellation, sendBookingConfirmation } from "@/lib/email";
import { withStoreLock } from "@/lib/store";

// A cancelled booking stays cancelled: its nights may already belong to someone else.
const NEXT_STATUS: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["cancelled"],
  cancelled: [],
};

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthenticated(request)) return unauthorized();
  try {
    const { id } = await params;
    const { status } = await request.json();
    if (status !== "confirmed" && status !== "cancelled") {
      return errorResponse(400, "Ungültiger Status");
    }

    const result = await withStoreLock("bookings", async () => {
      const data = await readBookings();
      const booking = data.bookings.find((b) => b.id === id);
      if (!booking) return errorResponse(404, "Nicht gefunden");
      const previous = booking.status;
      if (!NEXT_STATUS[previous].includes(status)) {
        return errorResponse(409, "Die Anfrage wurde inzwischen schon bearbeitet. Bitte Liste aktualisieren.");
      }
      booking.status = status;
      await writeBookings(data);
      return { booking, previous };
    });
    if (result instanceof NextResponse) return result;

    revalidatePath("/", "layout");
    const { booking, previous } = result;
    const mailSent =
      status === "confirmed"
        ? await sendBookingConfirmation(booking)
        : await sendBookingCancellation(booking, previous === "confirmed");
    return NextResponse.json({ ...booking, mailSent });
  } catch (e) {
    return serverError(e);
  }
}
