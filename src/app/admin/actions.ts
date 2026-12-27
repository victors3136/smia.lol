"use server";

import { redirect } from "next/navigation";
import { hasConfiguredAdmins, isAdminEmail } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export async function signInAdmin(
  _previousState: { error: string | null },
  formData: FormData,
): Promise<{ error: string | null }> {
  if (!hasConfiguredAdmins()) {
    return { error: "Admin sign-in is not configured on this server yet." };
  }

  const emailValue = formData.get("email");
  const passwordValue = formData.get("password");
  const email = typeof emailValue === "string" ? emailValue.trim() : "";
  const password = typeof passwordValue === "string" ? passwordValue : "";

  if (!email || !password) {
    return { error: "Enter your admin email and password." };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user) {
      return { error: "Email or password is incorrect." };
    }

    if (!isAdminEmail(data.user.email)) {
      await supabase.auth.signOut({ scope: "local" });
      return { error: "This account is not permitted to access the admin area." };
    }
  } catch {
    return { error: "Unable to sign in right now. Check the Supabase configuration and try again." };
  }

  redirect("/admin");
}

export async function signOutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/login");
}