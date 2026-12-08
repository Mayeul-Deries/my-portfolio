import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient } from "./supabase-auth";

// Call first in every admin page and Server Action: the proxy check alone is only an optimistic redirect.
export async function requireAdmin() {
  const {
    data: { user },
  } = await (await createAuthClient()).auth.getUser();
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!user?.email || !admin || user.email.toLowerCase() !== admin) redirect("/admin/login");
  return user;
}

export const revalidateSite = () => {
  revalidatePath("/[lang]", "layout");
  revalidatePath("/sitemap.xml");
};
