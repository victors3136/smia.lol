import { redirect } from "next/navigation";
import { signOutAdmin } from "@/app/admin/actions";
import { PostForm } from "@/app/admin/post-form";
import { SkyLayout } from "@/app/feed/sky-layout";
import { ThemeToggle } from "@/app/feed/theme-toggle";
import { isAdminUser } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { ButtonIcon } from "@/lib/button-icon";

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
              <ButtonIcon className="icon-button__icon" name="sign-out" />
            </button>
          </form>
        </>
      )}
      headerClassName="gap-3"
    >
      <section className="py-6 sm:py-16">
        <div className="pixel-border admin-panel p-6 shadow-sm sm:p-8" id="add-post">
          <PostForm />
        </div>
      </section>
    </SkyLayout>
  );
}
