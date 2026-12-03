import "server-only";
import { createClient } from "@supabase/supabase-js";

// Secret key: bypasses RLS, so this client must never reach the browser.
export const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
  auth: { persistSession: false },
});

export const mediaUrl = (path: string) => db.storage.from("media").getPublicUrl(path).data.publicUrl;
