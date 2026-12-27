"use client";

import { useState } from "react";
import { PostCard } from "@/app/feed/post-card";
import type { FeedCursor, FeedPost } from "@/lib/posts";
import type { FeedPage } from "@/lib/feed-page";
import { ButtonIcon } from "@/lib/button-icon";

export function PostFeed({
  initialPosts,
  initialHasMore,
  initialNextCursor,
  isAdmin,
}: {
  initialPosts: FeedPost[];
  initialHasMore: boolean;
  initialNextCursor: FeedCursor | null;
  isAdmin: boolean;
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [cursor, setCursor] = useState(initialNextCursor);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    if (!cursor || isLoading || !hasMore) return;

    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({ createdAt: cursor.createdAt, id: cursor.id });
      const response = await fetch(`/api/posts?${params.toString()}`, { cache: "no-store" });
      const page = (await response.json()) as FeedPage | { error?: string };

      if (!response.ok || !("posts" in page)) {
        throw new Error("error" in page && page.error ? page.error : "The feed could not be loaded. Please try again.");
      }

      setPosts((current) => [...current, ...page.posts]);
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "The feed could not be loaded. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {posts.length > 0 ? (
        <div className="space-y-5 sm:space-y-7">
          {posts.map((post) => <PostCard canDelete={isAdmin} key={post.id} post={post} />)}
        </div>
      ) : (
        <div aria-hidden="true" className="feed-empty-space" />
      )}

      {error && <p aria-live="polite" className="text-center text-sm text-[var(--danger)]" role="alert">{error}</p>}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            aria-label={isLoading ? "Loading more posts" : "Load more posts"}
            className="icon-button feed-more-button"
            disabled={isLoading}
            onClick={loadMore}
            type="button"
          >
            <ButtonIcon className={isLoading ? "feed-more-icon feed-more-icon--loading" : "feed-more-icon"} name="arrow-down" />
          </button>
        </div>
      )}
    </>
  );
}
