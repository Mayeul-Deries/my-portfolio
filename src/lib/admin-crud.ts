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
export async function saveRow(table: SortedTable, id: string | null, input: object) {
  const values = { ...input, updated_at: new Date().toISOString() }; // needs 0003_admin_v2.sql
  if (id) return (await db.from(table).update(values).eq("id", id)).error;
  const { data: last } = await db.from(table).select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
  return (await db.from(table).insert({ ...values, sort_order: (last?.sort_order ?? 0) + 1, published: false })).error;
}

const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// saveRow plus the optional "image" file of the form. Call requireAdmin() first, like for saveRow.
export async function saveRowWithImage(
  table: "projects" | "testimonials",
  column: "image_path" | "avatar_path",
  id: string | null,
  values: object,
  fd: FormData,
) {
  const file = fd.get("image");
  const image = file instanceof File && file.size > 0 ? file : null;
  if (image && !IMAGE_TYPES[image.type]) return { imageError: "PNG, JPEG ou WebP uniquement." };
  if (image && image.size > MAX_IMAGE_BYTES) return { imageError: "4 Mo maximum." };

  const rowId = id ?? crypto.randomUUID();
  let oldPath: string | null = null;
  if (id) {
    const { data, error } = await db.from(table).select(column).eq("id", id).single();
    if (error) return { error };
    oldPath = (data as unknown as Record<string, string | null>)[column];
  }

  let path = oldPath;
  if (image) {
    // Versioned name: the Storage CDN caches by path, so a replaced image needs a new one.
    path = `${table}/${rowId}-${Date.now()}.${IMAGE_TYPES[image.type]}`;
    const { error } = await db.storage.from("media").upload(path, image, { contentType: image.type });
    if (error) return { imageError: `Envoi de l’image impossible : ${error.message}` };
  }

  const error = await saveRow(table, id, { ...values, ...(!id && { id: rowId }), [column]: path });
  // Drop whichever file the row does not point to: the replaced one on success, the new upload on failure.
  const orphan = path === oldPath ? null : error ? path : oldPath;
  if (orphan) await db.storage.from("media").remove([orphan]);
  return { error };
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

// One featured offer at most (unique index): unset the old one first.
export async function setFeaturedService(id: string) {
  await requireAdmin();
  const off = await db.from("services").update({ featured: false }).eq("featured", true);
  fail("unfeature services", off.error);
  const on = await db.from("services").update({ featured: true }).eq("id", id);
  fail("feature services", on.error);
  done("services");
}

// No redirect: opening a lead marks it read, so the caller decides what to refresh.
export async function markLead(id: string, read: boolean) {
  await requireAdmin();
  const { error } = await db
    .from("leads")
    .update({ read_at: read ? new Date().toISOString() : null })
    .eq("id", id);
  fail("mark lead", error);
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
