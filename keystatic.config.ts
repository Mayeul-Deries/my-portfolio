import { collection, config, fields, singleton } from "@keystatic/core";

// Content files store both languages side by side as { fr, en }.
const localized = (label: string, multiline = false) =>
  fields.object(
    { fr: fields.text({ label: "FR", multiline }), en: fields.text({ label: "EN", multiline }) },
    { label, layout: [6, 6] },
  );

const list = (label: string) => fields.array(fields.text({ label }), { label, itemLabel: (item) => item.value });

const localizedList = (label: string) =>
  fields.object({ fr: list(`${label} (FR)`), en: list(`${label} (EN)`) }, { label, layout: [6, 6] });

export default config({
  // Every save is a commit on GitHub (sign-in required, only accounts with write access can save); Vercel then redeploys.
  storage: { kind: "github", repo: "Mayeul-Deries/my-portfolio" },
  ui: { brand: { name: "Portfolio" } },
  singletons: {
    profile: singleton({
      label: "Profil",
      path: "content/profile",
      format: { data: "json" },
      schema: {
        bio: localized("Bio", true),
        roles: localizedList("Textes défilants du Hero"),
        skills: list("Compétences"),
        location: localized("Localisation"),
        email: fields.text({ label: "Email" }),
        whatsapp: fields.text({ label: "WhatsApp", description: "Indicatif sans +, ex. 33612345678" }),
        linkedin: fields.url({ label: "LinkedIn" }),
        github: fields.url({ label: "GitHub" }),
      },
    }),
  },
  collections: {
    projects: collection({
      label: "Projets",
      path: "content/projects/*",
      format: { data: "json" },
      slugField: "title",
      columns: ["title", "order"],
      schema: {
        title: fields.slug({ name: { label: "Titre" } }),
        order: fields.integer({ label: "Ordre d'affichage", defaultValue: 1 }),
        icon: fields.select({
          label: "Icône",
          defaultValue: "folder",
          // Keys must match the icon map in src/components/sections/Projects.tsx.
          options: [
            { label: "Dossier", value: "folder" },
            { label: "Tableur", value: "sheet" },
            { label: "Code", value: "file-code" },
            { label: "Base de données", value: "database" },
            { label: "Brique", value: "toy-brick" },
            { label: "Robot", value: "bot" },
          ],
        }),
        tags: list("Tags"),
        stack: list("Stack"),
        github: fields.url({ label: "Lien GitHub" }),
        demo: fields.url({ label: "Lien démo" }),
        description: localized("Description", true),
        features: localizedList("Fonctionnalités"),
      },
    }),
    experiences: collection({
      label: "Expériences",
      path: "content/experiences/*",
      format: { data: "json" },
      slugField: "company",
      columns: ["company", "start"],
      schema: {
        company: fields.slug({ name: { label: "Entreprise / École" } }),
        type: fields.select({
          label: "Type",
          defaultValue: "work",
          options: [
            { label: "Expérience pro", value: "work" },
            { label: "Formation", value: "education" },
          ],
        }),
        start: fields.integer({ label: "Année de début", validation: { isRequired: true } }),
        end: fields.integer({ label: "Année de fin", description: "Vide = en cours" }),
        role: localized("Poste / Diplôme"),
        description: localized("Description", true),
      },
    }),
  },
});
