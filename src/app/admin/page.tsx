import { redirect } from "next/navigation";
import { signOutAdmin } from "@/app/admin/actions";
import { PostForm } from "@/app/admin/post-form";
import { SkyLayout } from "@/app/feed/sky-layout";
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
    <SkyLayout
      containerClassName="min-h-screen max-w-5xl px-4 py-4 sm:px-10 sm:py-10"
      headerActions={(
        <>
          <ThemeToggle />
          <form action={signOutAdmin}>
            <button aria-label="Sign out" className="icon-button" title="Sign out" type="submit">
              <svg aria-hidden="true" className="icon-button__icon" fill="none" viewBox="0 0 24 24">
                <path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10m5-4 4-4-4-4m4 4H9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
              </svg>
            </button>
          </form>
        </>
      )}
      headerClassName="gap-3"
    >
      <section className="py-6 sm:py-16">
        <div className="admin-panel rounded-3xl border p-6 shadow-sm sm:p-8" id="add-post">
          <PostForm />
        </div>
      </section>
    </SkyLayout>
  );
}
