import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getDictionary, localePath } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Mascot } from "./Mascot";

// Bilingual: not-found files receive no props, so the language is unknown.
// Plain <a>: global-not-found renders outside the root layouts, a full page load is expected.
export function NotFound() {
  const fr = getDictionary("fr").notFound;
  const en = getDictionary("en").notFound;
  const home = localePath("fr");
  return (
    <main
      id="main"
      className="mx-auto grid min-h-svh max-w-[75rem] grid-cols-[minmax(0,1fr)] content-center gap-3 px-[clamp(0.875rem,3vw,2rem)] py-10 md:gap-4 lg:grid-cols-12"
    >
      <Card className="items-center justify-center p-[clamp(1.25rem,3vw,2rem)] lg:col-span-5">
        <Mascot className="size-40 lg:size-56" />
      </Card>
      <Card className="items-start justify-center gap-5 p-[clamp(1.25rem,4vw,3.25rem)] lg:col-span-7">
        <div lang="fr">
          <h1 className="text-[clamp(2.25rem,1rem+4.4vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.038em] text-balance">{fr.title}</h1>
          <p className="mt-4 text-lg text-muted-foreground">{fr.text}</p>
        </div>
        <p lang="en" className="text-muted-foreground">
          {en.title}. {en.text}
        </p>
        <div className="flex flex-col gap-3 self-stretch sm:flex-row sm:flex-wrap">
          <a lang="fr" href={home} className={buttonVariants({ size: "lg" })}>
            {fr.home}
          </a>
          <a lang="en" hrefLang="en" href={localePath("en")} className={buttonVariants({ variant: "outline", size: "lg" })}>
            {en.home}
          </a>
        </div>
        <a lang="fr" href={`${home}#work`} className={cn(buttonVariants({ variant: "link" }), "px-0")}>
          {fr.work}
        </a>
      </Card>
    </main>
  );
}
