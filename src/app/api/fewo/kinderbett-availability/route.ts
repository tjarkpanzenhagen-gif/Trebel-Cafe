import { NextRequest, NextResponse } from "next/server";
import { errorResponse, serverError } from "@/lib/api";
import { overlaps, readBookings } from "@/lib/bookings-store";
import { isDateKey } from "@/lib/dates";

export async function GET(request: NextRequest) {
  const checkIn = request.nextUrl.searchParams.get("checkIn");
  const checkOut = request.nextUrl.searchParams.get("checkOut");
  if (!isDateKey(checkIn) || !isDateKey(checkOut)) {
    return errorResponse(400, "checkIn und checkOut erforderlich (JJJJ-MM-TT)");
  }

  try {
    const { bookings } = await readBookings();
    const conflictEnds = bookings
      .filter((b) => b.extras.kinderbett && overlaps(b, checkIn, checkOut))
      .map((b) => b.checkOut)
      .sort();
    return NextResponse.json(
      conflictEnds.length > 0
        ? { available: false, nextAvailableDate: conflictEnds.at(-1) }
        : { available: true }
    );
  } catch (e) {
    return serverError(e);
  }
}
