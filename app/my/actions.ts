'use server'

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function deleteAccount() {
  // 1. Verify current user session
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Unauthorized");
  }

  // 2. Use Admin Client to delete user
  // This requires SUPABASE_SERVICE_ROLE_KEY in .env
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error("Missing server configuration (SUPABASE_SERVICE_ROLE_KEY)");
  }

  const supabaseAdmin = createAdminClient();
  const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(user.id);

  if (deleteError) {
    console.error("Failed to delete user:", deleteError);
    throw new Error("Failed to delete account");
  }

  // 3. Sign out
  await supabase.auth.signOut();
  
  // 4. Redirect to home
  revalidatePath("/", "layout");
  redirect("/?deleted=true"); // Add a query param to indicate deletion if needed
}
