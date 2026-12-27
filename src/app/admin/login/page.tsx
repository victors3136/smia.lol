import Link from "next/link";
import { LoginForm } from "./login-form";

export default function AdminLoginPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-8 sm:px-10 sm:py-12">
      <header className="flex items-center justify-between border-b border-[var(--border)] pb-5">
        <Link className="text-sm font-semibold tracking-wide" href="/">
          POSTS
        </Link>
        <span className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--muted)]">
          Admin access
        </span>
      </header>

      <section className="flex flex-1 items-center justify-center py-14">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-white p-7 shadow-sm sm:p-10">
          <div className="mb-8 flex size-12 items-center justify-center rounded-2xl bg-[#eaf0eb] text-[var(--accent)]" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" className="size-6" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10m-11 0h13v10h-13V10Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="12" cy="15" r="1" fill="currentColor" />
            </svg>
          </div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
            Private workspace
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight">Admin sign in</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Sign in with your admin username and password. Your account needs the trusted admin App Metadata claim enabled.
          </p>

          <LoginForm />

          <p className="mt-7 border-t border-[var(--border)] pt-5 text-xs leading-5 text-[var(--muted)]">
            Admin accounts are provisioned by the site owner. There is no public sign-up.
          </p>
        </div>
      </section>
    </main>
  );
}