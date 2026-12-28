import "server-only";

import { isAdminUser } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";

export async function getAdminSession() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  return !error && user && isAdminUser(user) ? { supabase, user } : null;
}

export type AdminSession = NonNullable<Awaited<ReturnType<typeof getAdminSession>>>;
