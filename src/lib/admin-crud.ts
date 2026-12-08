import "server-only";
import { redirect } from "next/navigation";
import { requireAdmin, revalidateSite } from "./admin";
import { db } from "./db";

// Plain server helpers, deliberately not Server Actions: the table name must never come from the client.
type SortedTable = "projects" | "services" | "testimonials" | "faqs";
type Table = SortedTable | "experiences" | "leads";

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

export function done(table: Table): never {
  revalidateSite();
  redirect(`/admin/${table === "faqs" ? "faq" : table}?saved=1`);
}

// id null = create: appended last and hidden until published.
export async function saveRow(table: SortedTable, id: string | null, values: object) {
  if (id) return (await db.from(table).update(values).eq("id", id)).error;
  const { data: last } = await db.from(table).select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
  return (await db.from(table).insert({ ...values, sort_order: (last?.sort_order ?? 0) + 1, published: false })).error;
}

export async function togglePublishedRow(table: Exclude<Table, "leads">, id: string, published: boolean) {
  await requireAdmin();
  const { error } = await db.from(table).update({ published: !published }).eq("id", id);
  fail(`toggle ${table}`, error);
  done(table);
}

// Swaps sort_order with the neighbour in the given direction.
export async function moveRow(table: SortedTable, id: string, dir: -1 | 1) {
  await requireAdmin();
  const { data, error } = await db.from(table).select("id, sort_order").order("sort_order");
  fail(`move ${table}`, error);
  const i = data!.findIndex((r) => r.id === id);
  const other = data![i + dir];
  if (i >= 0 && other) {
    const a = await db.from(table).update({ sort_order: other.sort_order }).eq("id", id);
    fail(`move ${table}`, a.error);
    const b = await db.from(table).update({ sort_order: data![i].sort_order }).eq("id", other.id);
    fail(`move ${table}`, b.error);
  }
  done(table);
}

// fileColumn: the row's file in the "media" bucket, removed with it.
export async function deleteRow(table: Table, id: string, fileColumn?: "image_path" | "avatar_path") {
  await requireAdmin();
  const { data, error } = await db.from(table).delete().eq("id", id).select().maybeSingle();
  fail(`delete ${table}`, error);
  const file = fileColumn && data?.[fileColumn];
  if (file) await db.storage.from("media").remove([file]);
  done(table);
}
