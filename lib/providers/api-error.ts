import { NextResponse } from "next/server";
import { TmdbApiError, TmdbConfigurationError } from "@/lib/providers/tmdb";

export function providerErrorResponse(error: unknown): NextResponse {
  if (error instanceof TmdbConfigurationError) {
    return NextResponse.json(
      { error: "Metadata provider is not configured." },
      { status: 503 },
    );
  }

  if (error instanceof TmdbApiError) {
    return NextResponse.json(
      { error: "The metadata provider could not complete the request." },
      { status: error.status >= 400 && error.status < 600 ? error.status : 502 },
    );
  }

  if (error instanceof RangeError) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json(
    { error: "An unexpected metadata error occurred." },
    { status: 500 },
  );
}
