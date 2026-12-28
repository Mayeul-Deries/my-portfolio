import { describe, expect, it } from "vitest";
import { collectionStats, isUnread, recentChanges, replyHref, todos, type AdminContent } from "./admin-dashboard";

const l = (fr: string, en = `${fr}-en`) => ({ fr, en });

const content = (over: object = {}) =>
  ({
    profile: { siret: "12345678900011", address: "1 rue X", booking_url: "https://cal.com/x", bio: l("Bio") },
    services: [{ id: "s1", title: l("Vitrine"), price_from: 990, published: true, featured: true }],
    projects: [{ id: "p1", title: l("Outil"), slug: "outil", image_path: "a.png", context: l("Pb"), published: true }],
    faqs: [],
    testimonials: [],
    experiences: [],
    ...over,
  }) as unknown as AdminContent;

const texts = (c: AdminContent) => todos(c).map((t) => t.text);

describe("todos", () => {
  it("is empty when everything is filled", () => {
    expect(todos(content())).toEqual([]);
  });

  it("flags missing legal fields, booking link, price and featured offer", () => {
    const result = texts(
      content({
        profile: {},
        services: [{ id: "s1", title: l("Auto"), price_from: null, published: true, featured: false }],
      }),
    );
    expect(result).toEqual([
      "SIRET ou adresse à renseigner",
      "Lien de réservation vide",
      "Aucune offre publiée n’est mise en avant",
      "« Auto » sans prix, affichée « Sur devis »",
    ]);
  });

  it("does not flag the featured offer before the 0003 column exists", () => {
    expect(texts(content({ services: [{ id: "s1", title: l("V"), price_from: 1, published: true }] }))).toEqual([]);
  });

  it("flags incomplete published case studies and ignores hidden ones", () => {
    const bare = { title: l("Outil"), slug: null, image_path: null, context: null };
    expect(texts(content({ projects: [{ id: "p1", ...bare, published: true }] }))).toEqual([
      "« Outil » : il manque adresse de page, image, problème",
    ]);
    expect(texts(content({ projects: [{ id: "p2", ...bare, published: false }] }))).toEqual([]);
  });

  it("counts published rows with French text but no English", () => {
    const faqs = [
      { published: true, question: l("Q", ""), answer: l("R") },
      { published: true, question: l("Q"), answer: { fr: ["a"], en: [] } },
      { published: true, question: l("Q"), answer: l("R") },
      { published: false, question: l("Q", ""), answer: l("R") },
    ];
    expect(texts(content({ faqs }))).toEqual(["Texte anglais manquant : FAQ (2)"]);
  });
});

describe("dashboard helpers", () => {
  it("counts published rows and keeps the latest change", () => {
    expect(collectionStats([{ published: true }, { published: false, updated_at: "2026-02-01" }])).toEqual({
      published: 1,
      total: 2,
      updatedAt: "2026-02-01",
    });
  });

  it("lists only dated changes, newest first", () => {
    const services = [
      { id: "a", title: l("Ancienne"), updated_at: "2026-01-01" },
      { id: "b", title: l("Récente"), updated_at: "2026-03-01" },
      { id: "c", title: l("Sans date") },
    ];
    expect(recentChanges(content({ services })).map((c) => c.href)).toEqual(["/admin/services/b", "/admin/services/a"]);
  });

  it("treats an absent read_at column as read", () => {
    expect([isUnread({}), isUnread({ read_at: null }), isUnread({ read_at: "2026-01-01" })]).toEqual([false, true, false]);
  });

  it("builds a reply link that cannot inject headers", () => {
    expect(replyHref({ email: "a@b.fr", locale: "fr", project_type: "Site" })).toBe("mailto:a@b.fr?subject=Votre%20demande%20%3A%20Site");
    expect(replyHref({ email: "a@b.fr?bcc=x@y.z", locale: "en", project_type: null })).not.toContain("?bcc");
  });
});
