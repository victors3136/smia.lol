import { POST_PAGE_SIZE } from "@/lib/app-constants";
import type { FeedCursor, FeedPost } from "@/lib/posts";

export type FeedPage = {
  posts: FeedPost[];
  hasMore: boolean;
  nextCursor: FeedCursor | null;
};

export function createFeedPage(fetchedPosts: FeedPost[], pageSize = POST_PAGE_SIZE): FeedPage {
  const hasMore = fetchedPosts.length > pageSize;
  const posts = hasMore ? fetchedPosts.slice(0, pageSize) : fetchedPosts;
  const lastPost = posts.at(-1);

  return {
    posts,
    hasMore,
    nextCursor: hasMore && lastPost ? { createdAt: lastPost.created_at, id: lastPost.id } : null,
  };
}
