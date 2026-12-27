import Link from "next/link";
import { PostFeed } from "@/app/feed/post-feed";
import { SkyScene } from "@/app/feed/sky-scene";
import { ThemeToggle } from "@/app/feed/theme-toggle";
import { isAdminUser } from "@/lib/admin";
import { getPublishedPosts } from "@/lib/posts";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 8;

export const dynamic = "force-dynamic";

async function isSignedInAdmin() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  return !error && isAdminUser(user);
}

export default async function PostsPage() {
  const [initialPage, isAdmin] = await Promise.all([
    getPublishedPosts(PAGE_SIZE + 1),
    isSignedInAdmin(),
  ]);
  const initialHasMore = initialPage.length > PAGE_SIZE;
  const initialPosts = initialPage.slice(0, PAGE_SIZE);

  return (
    <main className="sky-page relative isolate min-h-screen overflow-hidden">
      <SkyScene />
      <div className="relative z-10 mx-auto max-w-5xl px-5 pb-20 pt-6 sm:px-10 sm:pt-10">
        <header className="sky-header flex items-center justify-end gap-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {isAdmin ? (
              <Link aria-label="Add a post" className="icon-button" href="/admin#add-post" title="Add a post">
                <svg aria-hidden="true" className="icon-button__icon icon-button__icon--add" fill="none" viewBox="0 0 24 24">
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
                </svg>
              </Link>
            ) : (
              <Link aria-label="Sign In" className="icon-button" href="/admin" title="Sign In">
                <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
                  <path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14m-5-4 4-4-4-4m4 4H4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </Link>
            )}
          </div>
        </header>

        <section aria-label="Posts" className="sky-feed" id="the-feed">
          <PostFeed
            initialHasMore={initialHasMore}
            initialPosts={initialPosts}
            isAdmin={isAdmin}
          />
        </section>

      </div>
    </main>
  );
}
