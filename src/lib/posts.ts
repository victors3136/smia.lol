import { createClient } from "@/lib/supabase/server";

export type FeedPost = {
  id: string;
  title: string | null;
  content: string | null;
  file_bucket: string;
  file_path: string | null;
  file_name: string | null;
  file_kind: "image" | "document" | null;
  created_at: string;
  attachment_url: string | null;
};

export type FeedCursor = {
  createdAt: string;
  id: string;
};

export async function getPublishedPostsPage(
  limit: number,
  cursor?: FeedCursor,
): Promise<FeedPost[]> {
  const supabase = await createClient();
  let query = supabase
    .from("posts")
    .select("id, title, content, file_bucket, file_path, file_name, file_kind, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false });

  if (cursor) {
    query = query.or(
      `created_at.lt.${cursor.createdAt},and(created_at.eq.${cursor.createdAt},id.lt.${cursor.id})`,
    );
  }

  const { data, error } = await query.limit(limit);

  if (error) {
    throw new Error(`Unable to load public feed: ${error.message}`);
  }

  return (data ?? []).map((post) => ({
    ...post,
    attachment_url: post.file_path
      ? supabase.storage.from(post.file_bucket).getPublicUrl(post.file_path).data.publicUrl
      : null,
  })) as FeedPost[];
}

export async function getPublishedPosts(limit: number): Promise<FeedPost[]> {
  try {
    return await getPublishedPostsPage(limit);
  } catch (error) {
    console.error(error);
    return [];
  }
}
