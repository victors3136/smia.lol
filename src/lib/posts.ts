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

export async function getPublishedPosts(limit = 50): Promise<FeedPost[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select("id, title, content, file_bucket, file_path, file_name, file_kind, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Unable to load public feed:", error.message);
    return [];
  }

  return (data ?? []).map((post) => ({
    ...post,
    attachment_url: post.file_path
      ? supabase.storage.from(post.file_bucket).getPublicUrl(post.file_path).data.publicUrl
      : null,
  })) as FeedPost[];
}
