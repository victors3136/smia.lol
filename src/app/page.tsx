import Link from "next/link";
import { signOutAdmin } from "@/app/admin/actions";
import { PostFeed } from "@/app/feed/post-feed";
import { SkyLayout } from "@/app/feed/sky-layout";
import { ThemeToggle } from "@/app/feed/theme-toggle";
import { POST_PAGE_SIZE } from "@/lib/app-constants";
import { createFeedPage } from "@/lib/feed-page";
import { isAdminUser } from "@/lib/admin";
import { getPublishedPosts } from "@/lib/posts";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function isSignedInAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  return !error && isAdminUser(user);
}

export default async function PostsPage() {
  const [initialFeed, isAdmin] = await Promise.all([
    getPublishedPosts(POST_PAGE_SIZE + 1).then(createFeedPage),
    isSignedInAdmin(),
  ]);

  return (
    <SkyLayout
      containerClassName="max-w-5xl px-4 pb-20 pt-4 sm:px-10 sm:pt-10"
      headerActions={(
        <>
          <ThemeToggle />
          {isAdmin ? (
            <>
              <Link aria-label="Add a post" className="icon-button" href="/admin#add-post" title="Add a post">
                <svg aria-hidden="true" className="icon-button__icon icon-button__icon--add" fill="none" viewBox="0 0 24 24">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
                </svg>
              </Link>
              <form action={signOutAdmin}>
                <button aria-label="Sign out" className="icon-button" title="Sign out" type="submit">
                  <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
                    <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10m5-4 4-4-4-4m4 4H9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                  </svg>
                </button>
              </form>
            </>
          ) : (
            <Link aria-label="Sign In" className="icon-button" href="/admin" title="Sign In">
              <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
                <path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14m-5-4 4-4-4-4m4 4H4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
              </svg>
            </Link>
          )}
        </>
      )}
      headerClassName="gap-3"
    >
      <section aria-label="Posts" className="sky-feed" id="the-feed">
        <PostFeed initialHasMore={initialFeed.hasMore} initialPosts={initialFeed.posts} isAdmin={isAdmin} />
      </section>
    </SkyLayout>
  );
}
