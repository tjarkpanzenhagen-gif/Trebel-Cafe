import { NextResponse } from "next/server";

export function errorResponse(status: number, error: string): NextResponse {
  return NextResponse.json({ error }, { status });
}

export function unauthorized(): NextResponse {
  return errorResponse(401, "Unauthorized");
}

export function serverError(cause: unknown, error = "Serverfehler. Bitte später erneut versuchen."): NextResponse {
  console.error(cause);
  return errorResponse(500, error);
}
