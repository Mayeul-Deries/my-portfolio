import { Fragment } from "react";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { SITE_URL } from "@/lib/i18n";

// The last item is the current page: the visible trail and the JSON-LD share one list.
export const Breadcrumb = ({ label, items }: { label: string; items: { name: string; path: string }[] }) => (
  <>
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: items.map(({ name, path }, i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + path })),
      }}
    />
    <nav aria-label={label} className="mb-2">
      <ol className="flex flex-wrap items-center gap-x-2.5 text-[0.9375rem] text-muted-foreground">
        {items.slice(0, -1).map(({ name, path }) => (
          <Fragment key={path}>
            <li>
              <Link href={path} className="inline-flex min-h-11 min-w-11 items-center underline-offset-4 hover:text-foreground hover:underline">
                {name}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
          </Fragment>
        ))}
        <li aria-current="page" className="min-w-0 font-semibold text-foreground">
          {items.at(-1)?.name}
        </li>
      </ol>
    </nav>
  </>
);
