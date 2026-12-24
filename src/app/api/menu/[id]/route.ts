import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { errorResponse, serverError, unauthorized } from "@/lib/api";
import { isAuthenticated } from "@/lib/auth";
import { parseMenuItem, readStoredMenu, writeMenu, type MenuItem } from "@/lib/menu-store";
import { withStoreLock } from "@/lib/store";

type Context = { params: Promise<{ id: string }> };

async function changeItem(id: string, changes: Partial<MenuItem>): Promise<MenuItem | null> {
  const updated = await withStoreLock("menu", async () => {
    const items = await readStoredMenu();
    const index = items.findIndex((item) => item.id === id && !item.deleted);
    if (index === -1) return null;
    const item = { ...items[index], ...changes };
    await writeMenu(items.with(index, item));
    return item;
  });
  if (updated) revalidatePath("/", "layout");
  return updated;
}

export async function PUT(request: NextRequest, { params }: Context) {
  if (!isAuthenticated(request)) return unauthorized();
  try {
    const { id } = await params;
    const parsed = parseMenuItem(await request.json());
    if (typeof parsed === "string") return errorResponse(400, parsed);
    const updated = await changeItem(id, parsed);
    return updated ? NextResponse.json(updated) : errorResponse(404, "Nicht gefunden");
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  if (!isAuthenticated(request)) return unauthorized();
  try {
    const { id } = await params;
    const deleted = await changeItem(id, { deleted: true });
    return deleted ? NextResponse.json({ ok: true }) : errorResponse(404, "Nicht gefunden");
  } catch (e) {
    return serverError(e);
  }
}
