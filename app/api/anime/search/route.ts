import { NextRequest, NextResponse } from "next/server";
import { anilistProvider } from "@/lib/providers/anilist";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) return NextResponse.json({ items: [], page: 1, totalPages: 0, totalResults: 0 });
  try {
    const result = await anilistProvider.search(query, 1, 30);
    return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "AniList search is temporarily unavailable." }, { status: 502 });
  }
}
