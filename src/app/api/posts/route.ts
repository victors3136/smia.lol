import { NextResponse, type NextRequest } from "next/server";
import { getFeedPage } from "@/lib/posts";
import { UUID_PATTERN } from "@/lib/uuid";

const TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const createdAt = request.nextUrl.searchParams.get("createdAt");
  const id = request.nextUrl.searchParams.get("id");

  if ((createdAt && !TIMESTAMP_PATTERN.test(createdAt)) || (id && !UUID_PATTERN.test(id))) {
    return NextResponse.json({ error: "Invalid feed cursor." }, { status: 400 });
  }
  if (Boolean(createdAt) !== Boolean(id)) {
    return NextResponse.json({ error: "Both cursor values are required." }, { status: 400 });
  }

  try {
    const page = await getFeedPage(createdAt && id ? { createdAt, id } : undefined);

    return NextResponse.json(
      page,
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Unable to load another feed page:", error);
    return NextResponse.json({ error: "The feed could not be loaded. Please try again." }, { status: 500 });
  }
}
