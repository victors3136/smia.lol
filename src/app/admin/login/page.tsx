import { SkyLayout } from "@/app/feed/sky-layout";
import { ThemeToggle } from "@/app/feed/theme-toggle";
import { LoginForm } from "./login-form";

export default function AdminLoginPage() {
  return (
    <SkyLayout
      containerClassName="flex min-h-screen max-w-5xl flex-col px-4 py-5 sm:px-10 sm:py-10"
      headerActions={<ThemeToggle />}
    >
      <section className="flex flex-1 items-center justify-center py-12">
        <div className="admin-panel w-full max-w-md rounded-3xl border p-7 shadow-sm sm:p-10">
          <div className="login-lock-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10m-11 0h13v10h-13V10Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="12" cy="15" r="1" fill="currentColor" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">Sign In</h1>
          <LoginForm />
        </div>
      </section>
    </SkyLayout>
  );
}