import Link from "next/link";
import { signOutAdmin } from "@/app/admin/actions";
import { PostFeed } from "@/app/feed/post-feed";
import { InfoContactSection } from "@/app/feed/info-contact-section";
import { SkyLayout } from "@/app/feed/sky-layout";
import { ThemeToggle } from "@/app/feed/theme-toggle";
import { POST_PAGE_SIZE } from "@/lib/app-constants";
import { createFeedPage } from "@/lib/feed-page";
import { isAdminUser } from "@/lib/admin";
import { getPublishedPosts } from "@/lib/posts";
import { createClient } from "@/lib/supabase/server";
import { ButtonIcon } from "@/lib/button-icon";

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
          <InfoContactSection
            imageAlt="cool poza"
            imageSrc="/info-page-photo.png"
            rows={[
              { label: "Email", value: "abcd@ef.com" },
              { label: "Instagram", value: "@pnlcluj" },
            ]}
          />
          {isAdmin ? (
            <>
              <Link aria-label="Add a post" className="icon-button" href="/admin#add-post" title="Add a post">
                <ButtonIcon className="icon-button__icon icon-button__icon--add" name="plus" />
              </Link>
              <form action={signOutAdmin}>
                <button aria-label="Sign out" className="icon-button" title="Sign out" type="submit">
                  <ButtonIcon className="icon-button__icon" name="sign-out" />
                </button>
              </form>
            </>
          ) : (
            <Link aria-label="Sign In" className="icon-button" href="/admin" title="Sign In">
              <ButtonIcon className="icon-button__icon" name="sign-in" />
            </Link>
          )}
        </>
      )}
      headerClassName="gap-3"
    >
      <section aria-label="Posts" className="sky-feed" id="the-feed">
        <PostFeed
          initialHasMore={initialFeed.hasMore}
          initialNextCursor={initialFeed.nextCursor}
          initialPosts={initialFeed.posts}
          isAdmin={isAdmin}
        />
      </section>
    </SkyLayout>
  );
}
