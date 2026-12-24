import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse, serverError, unauthorized } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";
import { parseMenuItem, readStoredMenu, writeMenu } from "@/lib/menu-store";
import { withStoreLock } from "@/lib/store";

export async function POST(request: NextRequest) {
  if (!isAuthenticated(request)) return unauthorized();
  try {
    const parsed = parseMenuItem(await request.json());
    if (typeof parsed === "string") return errorResponse(400, parsed);
    const newItem = { id: randomUUID(), ...parsed };
    await withStoreLock("menu", async () => writeMenu([...(await readStoredMenu()), newItem]));
    revalidatePath("/", "layout");
    return NextResponse.json(newItem, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
