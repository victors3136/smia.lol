import Link from "next/link";
import { SignOutButton } from "@/app/admin/sign-out-button";
import { PostFeed } from "@/app/feed/post-feed";
import { InfoContactSection } from "@/app/feed/info-contact-section";
import { SkyLayout } from "@/app/feed/sky-layout";
import { ThemeToggle } from "@/app/feed/theme-toggle";
import { getAdminSession } from "@/lib/admin-session";
import { ButtonIcon } from "@/lib/button-icon";
import { getInitialFeedPage } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function PostsPage() {
  const [initialFeed, adminSession] = await Promise.all([getInitialFeedPage(), getAdminSession()]);
  const isAdmin = adminSession !== null;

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
              <SignOutButton />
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
        <PostFeed initialPage={initialFeed} isAdmin={isAdmin} />
      </section>
    </SkyLayout>
  );
}
