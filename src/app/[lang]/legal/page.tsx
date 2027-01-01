import type { Locale, Localized } from "@/lib/i18n";
import { LegalPage, legalMetadata, type LegalCopy } from "./LegalPage";

// Only the static locales exist; unknown first segments fall through to the branded 404.
export const dynamicParams = false;

const copy: Localized<LegalCopy> = {
  fr: {
    title: "Mentions légales",
    description: "Éditeur, hébergeur et informations légales du site de Mayeul Deries, développeur web freelance à Grenoble.",
    sections: ({ profile: { email }, legal: { name, status, siret, address, publicationDirector, vatNote, host } }) => [
      {
        title: "Éditeur du site",
        body: (
          <>
            <p>
              {name}
              {siret && ", entrepreneur individuel sous le régime de la micro-entreprise"}.
            </p>
            {status && <p>Statut : {status}</p>}
            {siret && <p>SIRET : {siret}</p>}
            {address && <p>Adresse : {address}</p>}
            <p>
              E-mail : <a href={`mailto:${email}`}>{email}</a>
            </p>
            {siret && <p>{vatNote ?? "TVA non applicable, art. 293 B du CGI."}</p>}
          </>
        ),
      },
      { title: "Directeur de la publication", body: <p>{publicationDirector}</p> },
      {
        title: "Hébergeur",
        body: (
          <p>
            Ce site fonctionne sur un serveur privé et il est diffusé par le réseau de {host.name}, {host.address}.{" "}
            <a href={host.website}>{host.website}</a>
          </p>
        ),
      },
      {
        title: "Propriété intellectuelle",
        body: (
          <p>
            Les textes, visuels et le logo de ce site appartiennent à {name}, sauf mention contraire. Les marques et logos de tiers restent
            la propriété de leurs titulaires.
          </p>
        ),
      },
    ],
  },
  en: {
    title: "Legal notice",
    description: "Publisher, hosting provider and legal information for the website of Mayeul Deries, freelance web developer in Grenoble.",
    sections: ({ profile: { email }, legal: { name, status, siret, address, publicationDirector, vatNote, host } }) => [
      {
        title: "Publisher",
        body: (
          <>
            <p>
              {name}
              {siret && ", sole trader registered as a French micro-entreprise"}.
            </p>
            {status && <p>Status: {status}</p>}
            {siret && <p>SIRET: {siret}</p>}
            {address && <p>Address: {address}</p>}
            <p>
              Email: <a href={`mailto:${email}`}>{email}</a>
            </p>
            {siret && <p>{vatNote ?? "VAT not applicable, art. 293 B of the French tax code."}</p>}
          </>
        ),
      },
      { title: "Publication director", body: <p>{publicationDirector}</p> },
      {
        title: "Hosting provider",
        body: (
          <p>
            This website runs on a private server and is delivered through the network of {host.name}, {host.address}.{" "}
            <a href={host.website}>{host.website}</a>
          </p>
        ),
      },
      {
        title: "Intellectual property",
        body: (
          <p>
            The texts, visuals and logo on this site belong to {name}, unless stated otherwise. Third-party trademarks and logos remain the
            property of their owners.
          </p>
        ),
      },
    ],
  },
};

type Props = { params: Promise<{ lang: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return legalMetadata(lang, "legal", copy[lang]);
}

export default async function Page({ params }: Props) {
  return <LegalPage lang={(await params).lang} page="legal" copy={copy} />;
}
