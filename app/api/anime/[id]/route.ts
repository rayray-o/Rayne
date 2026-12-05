import { NextResponse } from "next/server";
import { anilistProvider } from "@/lib/providers/anilist";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { id } = await context.params;

  try {
    const result = await anilistProvider.getDetails(id);

    return NextResponse.json(result, {
      headers: {
        "Cache-Control":
          "public, s-maxage=1800, stale-while-revalidate=3600",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "AniList title details are unavailable." },
      { status: 502 },
    );
  }
}
