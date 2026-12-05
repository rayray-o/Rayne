import { NextRequest, NextResponse } from "next/server";
import { providerErrorResponse } from "@/lib/providers/api-error";
import { tmdbProvider } from "@/lib/providers/tmdb";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const window = searchParams.get("window") === "day" ? "day" : "week";
    const pageValue = Number(searchParams.get("page") ?? "1");
    const page = Number.isFinite(pageValue) ? Math.max(1, Math.floor(pageValue)) : 1;

    const result = await tmdbProvider.getTrending({ window, page });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" },
    });
  } catch (error) {
    return providerErrorResponse(error);
  }
}
