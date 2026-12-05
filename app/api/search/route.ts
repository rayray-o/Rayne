import { NextRequest, NextResponse } from "next/server";
import { providerErrorResponse } from "@/lib/providers/api-error";
import { tmdbProvider } from "@/lib/providers/tmdb";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) {
    return NextResponse.json({ items: [], page: 1, totalPages: 0, totalResults: 0 });
  }

  try {
    const result = await tmdbProvider.search(query, { page: 1 });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return providerErrorResponse(error);
  }
}
