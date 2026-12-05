import { NextResponse } from "next/server";
import type { MediaType } from "@/types/media";
import { providerErrorResponse } from "@/lib/providers/api-error";
import { tmdbProvider } from "@/lib/providers/tmdb";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ type: string; id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { type, id } = await context.params;
  if (type !== "movie" && type !== "tv") {
    return NextResponse.json({ error: "Media type must be movie or tv." }, { status: 400 });
  }

  try {
    const result = await tmdbProvider.getDetails(type as MediaType, id);
    return NextResponse.json(result, {
      headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
    });
  } catch (error) {
    return providerErrorResponse(error);
  }
}
