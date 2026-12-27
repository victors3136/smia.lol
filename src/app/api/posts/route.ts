import { NextResponse, type NextRequest } from "next/server";
import { POST_PAGE_SIZE } from "@/lib/app-constants";
import { createFeedPage } from "@/lib/feed-page";
import { getPublishedPostsPage } from "@/lib/posts";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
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
    const fetched = await getPublishedPostsPage(POST_PAGE_SIZE + 1, createdAt && id ? { createdAt, id } : undefined);
    const page = createFeedPage(fetched);

    return NextResponse.json(
      page,
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Unable to load another feed page:", error);
    return NextResponse.json({ error: "The feed could not be loaded. Please try again." }, { status: 500 });
  }
}
