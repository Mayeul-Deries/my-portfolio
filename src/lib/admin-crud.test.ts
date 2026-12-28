import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  deleteRow,
  filterRows,
  joinRows,
  markLead,
  metricLines,
  moveRow,
  saved,
  saveRow,
  saveRowWithImage,
  setFeaturedProject,
  setFeaturedService,
  togglePublishedRow,
} from "./admin-crud";
import { parseLegal, parseProfile, parseProject } from "./schemas";

type Row = Record<string, unknown> & { id: string; sort_order: number };

// Just enough of the Supabase query builder, over one in-memory table.
const { fake, redirect, requireAdmin } = vi.hoisted(() => {
  const fake = { rows: [] as Row[], uploaded: [] as string[], removed: [] as string[], writeError: null as { message: string } | null };
  return { fake, redirect: vi.fn(), requireAdmin: vi.fn() };
});

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect, RedirectType: { replace: "replace" } }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("./admin", () => ({ requireAdmin, revalidateSite: vi.fn() }));
vi.mock("./db", () => ({
  db: {
    storage: {
      from: () => ({
        upload: async (path: string) => (fake.uploaded.push(path), { error: null }),
        remove: async (paths: string[]) => fake.removed.push(...paths),
      }),
    },
    from: () => {
      let op = "select";
      let values = {} as Record<string, unknown>;
      let id: string | undefined;
      let featuredOnly = false;
      let ascending = true;
      let single = false;
      const run = () => {
        if (op !== "select" && fake.writeError) return { data: null, error: fake.writeError };
        const sorted = [...fake.rows].sort((a, b) => (a.sort_order - b.sort_order) * (ascending ? 1 : -1));
        const match = fake.rows.find((r) => r.id === id);
        if (op === "update" && match) Object.assign(match, values);
        if (op === "update" && featuredOnly) fake.rows.filter((r) => r.featured).forEach((r) => Object.assign(r, values));
        if (op === "insert") fake.rows.push(values as Row);
        if (op === "delete") fake.rows = fake.rows.filter((r) => r.id !== id);
        const data = op === "delete" || id ? match : sorted.map((r) => ({ ...r }));
        return { data: single && Array.isArray(data) ? (data[0] ?? null) : data, error: null };
      };
      const query = {
        select: () => query,
        limit: () => query,
        order: (_column: string, options?: { ascending: boolean }) => ((ascending = options?.ascending ?? true), query),
        eq: (column: string, value: string) => (column === "featured" ? (featuredOnly = true) : (id = value), query),
        update: (v: Record<string, unknown>) => ((op = "update"), (values = v), query),
        insert: (v: Record<string, unknown>) => ((op = "insert"), (values = v), query),
        delete: () => ((op = "delete"), query),
        maybeSingle: () => ((single = true), query),
        single: () => ((single = true), query),
        then: (resolve: (v: unknown) => void) => resolve(run()),
      };
      return query;
    },
  },
}));

const order = () => [...fake.rows].sort((a, b) => a.sort_order - b.sort_order).map((r) => r.id);

beforeEach(() => {
  vi.clearAllMocks();
  fake.uploaded = [];
  fake.removed = [];
  fake.writeError = null;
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
    // Stays on the current list, so its search and filters survive.
    expect(redirect).not.toHaveBeenCalled();
  });

  it("does nothing past either end", async () => {
    await moveRow("services", "a", -1);
    await moveRow("services", "c", 1);
    expect(order()).toEqual(["a", "b", "c"]);
  });

  it("flips published", async () => {
    await togglePublishedRow("faqs", "a", false);
    expect(fake.rows[0].published).toBe(true);
  });

  it("returns to the edit screen after a save", () => {
    saved("faqs", "a");
    expect(redirect).toHaveBeenCalledWith(expect.stringMatching(/^\/admin\/faq\/a\?saved=\d+$/), "replace");
  });

  it("deletes the row and its file", async () => {
    await deleteRow("projects", "a", "image_path");
    expect(order()).toEqual(["b", "c"]);
    expect(fake.removed).toEqual(["projects/a.png"]);
  });

  it("appends new rows last and hidden", async () => {
    await saveRow("faqs", null, { id: "d" });
    expect(fake.rows.at(-1)).toEqual({ id: "d", sort_order: 6, published: false, updated_at: expect.any(String) });
  });

  it("moves the featured flag from the old offer to the new one", async () => {
    fake.rows[0].featured = true;
    await setFeaturedService("b");
    expect(fake.rows.filter((r) => r.featured).map((r) => r.id)).toEqual(["b"]);
  });

  it("features and unfeatures a project without touching the others", async () => {
    fake.rows[1].featured = true;
    await setFeaturedProject("a", true);
    expect(fake.rows.map((r) => !!r.featured)).toEqual([true, true, false]);
    await setFeaturedProject("a", false);
    expect(fake.rows[0].featured).toBe(false);
  });

  it("marks a lead read, then unread", async () => {
    await markLead("a", true);
    expect(fake.rows[0].read_at).toEqual(expect.any(String));
    await markLead("a", false);
    expect(fake.rows[0].read_at).toBeNull();
  });

  it("does not feature or mark anything without the admin check", async () => {
    requireAdmin.mockRejectedValueOnce(new Error("redirect")).mockRejectedValueOnce(new Error("redirect"));
    await expect(setFeaturedService("b")).rejects.toThrow("redirect");
    await expect(markLead("a", true)).rejects.toThrow("redirect");
    expect(fake.rows.some((r) => r.featured || r.read_at)).toBe(false);
  });

  it("writes nothing when the admin check fails", async () => {
    requireAdmin.mockRejectedValueOnce(new Error("redirect"));
    await expect(deleteRow("projects", "a")).rejects.toThrow("redirect");
    expect(order()).toEqual(["a", "b", "c"]);
  });
});

const upload = (type = "image/png") => {
  const fd = new FormData();
  fd.set("image", new File(["x"], "x", { type }));
  return fd;
};

describe("saveRowWithImage", () => {
  it("stores a replaced image under a new name and removes the old file", async () => {
    await saveRowWithImage("projects", "image_path", "a", {}, upload());
    expect(fake.uploaded[0]).toMatch(/^projects\/a-\d+\.png$/);
    expect(fake.rows[0].image_path).toBe(fake.uploaded[0]);
    expect(fake.removed).toEqual(["projects/a.png"]);
  });

  it("keeps the current image when no file is sent", async () => {
    await saveRowWithImage("projects", "image_path", "a", {}, new FormData());
    expect(fake.rows[0].image_path).toBe("projects/a.png");
    expect(fake.removed).toEqual([]);
  });

  it("removes the new upload, not the current image, when the write fails", async () => {
    fake.writeError = { message: "duplicate" };
    const { error } = await saveRowWithImage("projects", "image_path", "a", {}, upload());
    expect(error).toBe(fake.writeError);
    expect(fake.removed).toEqual(fake.uploaded);
  });

  it("rejects other file types before uploading", async () => {
    expect(await saveRowWithImage("projects", "image_path", "a", {}, upload("image/svg+xml"))).toHaveProperty("imageError");
    expect(fake.uploaded).toEqual([]);
  });
});

const form = (entries: [string, string][]) => {
  const fd = new FormData();
  entries.forEach(([name, value]) => fd.append(name, value));
  return fd;
};

describe("form rows", () => {
  it("joins one field per row into one line per value", () => {
    const fd = form([
      ["deliverables_fr", "Une page"],
      ["deliverables_fr", "Référencement\nlocal"],
    ]);
    joinRows(fd, "deliverables_fr");
    expect(fd.get("deliverables_fr")).toBe("Une page\nRéférencement local");
  });

  it("builds key figures the project schema accepts, dropping empty rows", () => {
    const fd = form([
      ["metric_value", "3"],
      ["metric_fr", "pages"],
      ["metric_en", "pages"],
      ["metric_value", ""],
      ["metric_fr", ""],
      ["metric_en", ""],
    ]);
    expect(metricLines(fd)).toEqual({});
    expect(fd.get("metrics")).toBe("3 | pages | pages");
    const parsed = parseProject(fd);
    expect(parsed.success ? [] : parsed.error.issues.filter((i) => i.path[0] === "metrics")).toEqual([]);
  });

  it("refuses a half-filled or pipe-containing key figure", () => {
    const row = (value: string, fr: string) =>
      metricLines(
        form([
          ["metric_value", value],
          ["metric_fr", fr],
          ["metric_en", "x"],
        ]),
      ).error;
    expect(row("3", "")).toContain("Chiffre 1");
    expect(row("3", "a | b")).toContain("|");
  });
});

describe("filterRows", () => {
  const rows = [
    { search: "Équipe n8n", published: true, featured: true },
    { search: "Stocks", published: false },
  ];

  it("searches without accents or case and filters by status", () => {
    expect(filterRows(rows, "equipe")).toEqual([rows[0]]);
    expect(filterRows(rows, "", "masques")).toEqual([rows[1]]);
    expect(filterRows(rows, "", "avant")).toEqual([rows[0]]);
    expect(filterRows(rows, "stocks", "publies")).toEqual([]);
  });
});

it("keeps the profile form and the legal notice form on separate columns", () => {
  const profileKeys = ["bio", "roles", "skills", "location", "headline", "availability_status", "booking_url", "email", "whatsapp"];
  const legal = parseLegal(new FormData());
  expect(legal.success && Object.keys(legal.data).filter((key) => profileKeys.includes(key))).toEqual([]);
  const profile = parseProfile(
    form([
      ["bio_fr", "a"],
      ["bio_en", "a"],
      ["roles_fr", "a"],
      ["roles_en", "a"],
      ["location_fr", "a"],
      ["location_en", "a"],
      ["availability_status", "available"],
      ["email", "a@b.fr"],
      ["whatsapp", "33600000000"],
      ["linkedin_url", "https://a.fr"],
      ["github_url", "https://a.fr"],
      ["siret", "12345678901234"],
    ]),
  );
  expect(profile.success && "siret" in profile.data).toBe(false);
});
