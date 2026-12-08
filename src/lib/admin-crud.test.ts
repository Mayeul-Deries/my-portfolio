import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteRow, moveRow, saveRow, togglePublishedRow } from "./admin-crud";

type Row = Record<string, unknown> & { id: string; sort_order: number };

// Just enough of the Supabase query builder, over one in-memory table.
const { fake, redirect, requireAdmin } = vi.hoisted(() => {
  const fake = { rows: [] as Row[], removed: [] as string[] };
  return { fake, redirect: vi.fn(), requireAdmin: vi.fn() };
});

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect }));
vi.mock("./admin", () => ({ requireAdmin, revalidateSite: vi.fn() }));
vi.mock("./db", () => ({
  db: {
    storage: { from: () => ({ remove: async (paths: string[]) => fake.removed.push(...paths) }) },
    from: () => {
      let op = "select";
      let values = {} as Record<string, unknown>;
      let id: string | undefined;
      let ascending = true;
      let single = false;
      const run = () => {
        const sorted = [...fake.rows].sort((a, b) => (a.sort_order - b.sort_order) * (ascending ? 1 : -1));
        const match = fake.rows.find((r) => r.id === id);
        if (op === "update" && match) Object.assign(match, values);
        if (op === "insert") fake.rows.push(values as Row);
        if (op === "delete") fake.rows = fake.rows.filter((r) => r.id !== id);
        const data = op === "delete" ? match : sorted.map((r) => ({ ...r }));
        return { data: single && Array.isArray(data) ? (data[0] ?? null) : data, error: null };
      };
      const query = {
        select: () => query,
        limit: () => query,
        order: (_column: string, options?: { ascending: boolean }) => ((ascending = options?.ascending ?? true), query),
        eq: (_column: string, value: string) => ((id = value), query),
        update: (v: Record<string, unknown>) => ((op = "update"), (values = v), query),
        insert: (v: Record<string, unknown>) => ((op = "insert"), (values = v), query),
        delete: () => ((op = "delete"), query),
        maybeSingle: () => ((single = true), query),
        then: (resolve: (v: unknown) => void) => resolve(run()),
      };
      return query;
    },
  },
}));

const order = () => [...fake.rows].sort((a, b) => a.sort_order - b.sort_order).map((r) => r.id);

beforeEach(() => {
  vi.clearAllMocks();
  fake.removed = [];
  fake.rows = [
    { id: "a", sort_order: 1, published: false, image_path: "projects/a.png" },
    { id: "b", sort_order: 2, published: true },
    { id: "c", sort_order: 5, published: true },
  ];
});

describe("admin-crud", () => {
  it("swaps a row with its neighbour", async () => {
    await moveRow("projects", "c", -1);
    expect(order()).toEqual(["a", "c", "b"]);
    expect(redirect).toHaveBeenCalledWith("/admin/projects?saved=1");
  });

  it("does nothing past either end", async () => {
    await moveRow("services", "a", -1);
    await moveRow("services", "c", 1);
    expect(order()).toEqual(["a", "b", "c"]);
  });

  it("flips published and returns to the table's admin page", async () => {
    await togglePublishedRow("faqs", "a", false);
    expect(fake.rows[0].published).toBe(true);
    expect(redirect).toHaveBeenCalledWith("/admin/faq?saved=1");
  });

  it("deletes the row and its file", async () => {
    await deleteRow("projects", "a", "image_path");
    expect(order()).toEqual(["b", "c"]);
    expect(fake.removed).toEqual(["projects/a.png"]);
  });

  it("appends new rows last and hidden", async () => {
    await saveRow("faqs", null, { id: "d" });
    expect(fake.rows.at(-1)).toEqual({ id: "d", sort_order: 6, published: false });
  });

  it("writes nothing when the admin check fails", async () => {
    requireAdmin.mockRejectedValueOnce(new Error("redirect"));
    await expect(deleteRow("projects", "a")).rejects.toThrow("redirect");
    expect(order()).toEqual(["a", "b", "c"]);
  });
});
