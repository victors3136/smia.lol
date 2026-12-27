import { redirect } from "next/navigation";
import Link from "next/link";
import { signOutAdmin } from "@/app/admin/actions";
import { PostForm } from "@/app/admin/post-form";
import { isAdminUser } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user || !isAdminUser(user)) {
    redirect("/admin/login");
  }

  return (
    <main className="admin-page mx-auto min-h-screen max-w-4xl px-6 py-8 sm:px-10 sm:py-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <h1 className="text-xl font-semibold">New post</h1>
        </div>
        <div className="flex items-center gap-5">
          <Link aria-label="Back to posts" className="icon-button" href="/" title="Back to posts">
            <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
              <path d="M19 12H5m0 0 6 6m-6-6 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
            </svg>
          </Link>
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

      <section className="py-16">
        <div className="admin-panel mt-2 rounded-3xl border p-6 shadow-sm sm:p-8" id="add-post">
          <PostForm />
        </div>
      </section>
    </main>
  );
}
