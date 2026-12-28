import { redirect } from "next/navigation";
import { PostForm } from "@/app/admin/post-form";
import { SignOutButton } from "@/app/admin/sign-out-button";
import { SkyLayout } from "@/app/feed/sky-layout";
import { ThemeToggle } from "@/app/feed/theme-toggle";
import { getAdminSession } from "@/lib/admin-session";

export default async function AdminPage() {
  if (!(await getAdminSession())) {
    redirect("/admin/login");
  }

  return (
    <SkyLayout
      containerClassName="min-h-screen max-w-5xl px-4 py-4 sm:px-10 sm:py-10"
      headerActions={(
        <>
          <ThemeToggle />
          <SignOutButton />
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
