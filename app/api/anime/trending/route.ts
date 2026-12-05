import { NextResponse } from "next/server";
import { anilistProvider } from "@/lib/providers/anilist";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const pageValue = Number(url.searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageValue) ? Math.max(1, Math.floor(pageValue)) : 1;
  try {
    const result = await anilistProvider.getTrending(page, 30);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
    });
  } catch {
    return NextResponse.json({ error: "AniList catalogue is temporarily unavailable." }, { status: 502 });
  }
}
