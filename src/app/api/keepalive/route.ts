import { db } from "@/lib/db";

// Daily Vercel cron: a real query so the free Supabase project is not paused for inactivity.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  // Without the secret set, "Bearer undefined" would otherwise get through.
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const { error } = await db.from("profile").select("id").limit(1);
  return new Response(error ? "Database error" : "ok", { status: error ? 500 : 200 });
}
