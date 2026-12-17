import { buttonVariants } from "@/components/ui/button";
import { getDictionary, localePath } from "@/lib/i18n";
import { Mascot } from "./Mascot";

// Bilingual: not-found files receive no props, so the language is unknown.
// Plain <a>: global-not-found renders outside the root layouts, a full page load is expected.
export function NotFound() {
  const fr = getDictionary("fr").notFound;
  const en = getDictionary("en").notFound;
  const home = localePath("fr");
  return (
    <main id="main" className="mx-auto flex min-h-[70svh] max-w-6xl flex-col items-center justify-center gap-8 px-4 py-16 text-center sm:px-6">
      <Mascot />
      <div lang="fr" className="space-y-3">
        <h1 className="text-3xl font-bold sm:text-4xl">{fr.title}</h1>
        <p className="text-muted-foreground">{fr.text}</p>
      </div>
      <p lang="en" className="text-muted-foreground">
        {en.title}. {en.text}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <a lang="fr" href={home} className={buttonVariants({ className: "min-h-11" })}>
          {fr.home}
        </a>
        <a lang="en" hrefLang="en" href={localePath("en")} className={buttonVariants({ variant: "outline", className: "min-h-11" })}>
          {en.home}
        </a>
      </div>
      <a lang="fr" href={`${home}#work`} className={buttonVariants({ variant: "link", className: "min-h-11" })}>
        {fr.work}
      </a>
    </main>
  );
}
