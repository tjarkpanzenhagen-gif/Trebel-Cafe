import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse, serverError, unauthorized } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";
import { isDateKey } from "@/lib/dates";
import { readFewo, writeFewo } from "@/lib/fewo-store";
import { withStoreLock } from "@/lib/store";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isAuthenticated(request)) return unauthorized();
  try {
    const { id } = await params;
    const { blockedDates, global: isGlobal } = await request.json();
    if (!Array.isArray(blockedDates) || !blockedDates.every(isDateKey)) {
      return errorResponse(400, "blockedDates muss eine Liste von Tagen (JJJJ-MM-TT) sein");
    }

    const found = await withStoreLock("fewo", async () => {
      const data = await readFewo();
      const apartment = data.apartments.find((a) => a.id === id);
      if (isGlobal) data.globalBlockedDates = blockedDates;
      else if (apartment) apartment.blockedDates = blockedDates;
      else return false;
      await writeFewo(data);
      return true;
    });
    if (!found) return errorResponse(404, "Nicht gefunden");
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true, blockedDates });
  } catch (e) {
    return serverError(e);
  }
}
