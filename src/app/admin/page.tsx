import { redirect } from "next/navigation";
import Link from "next/link";
import { signOutAdmin } from "@/app/admin/actions";
import { PostForm } from "@/app/admin/post-form";
import { SkyScene } from "@/app/feed/sky-scene";
import { ThemeToggle } from "@/app/feed/theme-toggle";
import { isAdminUser } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user || !isAdminUser(user)) {
    redirect("/admin/login");
  }

  return (
    <main className="sky-page relative isolate min-h-screen overflow-hidden">
      <SkyScene />
      <div className="relative z-10 mx-auto min-h-screen max-w-4xl px-6 py-6 sm:px-10 sm:py-10">
        <header className="sky-header flex items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
          <div className="flex items-center gap-3">
            <Link aria-label="Back to posts" className="icon-button" href="/" title="Back to posts">
              <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
                <path d="M19 12H5m0 0 6 6m-6-6 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
              </svg>
            </Link>
            <h1 className="text-lg font-semibold">New post</h1>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={signOutAdmin}>
              <button
                aria-label="Sign out"
                className="icon-button"
                title="Sign out"
                type="submit"
              >
                <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
                  <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10m5-4 4-4-4-4m4 4H9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
                </svg>
              </button>
            </form>
          </div>
        </header>

        <section className="py-10 sm:py-16">
          <div className="admin-panel rounded-3xl border p-6 shadow-sm sm:p-8" id="add-post">
            <PostForm />
          </div>
        </section>
      </div>
    </main>
  );
}
