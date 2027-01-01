import type { Locale, Localized } from "@/lib/i18n";
import { LegalPage, legalMetadata, type LegalCopy } from "../legal/LegalPage";

// Only the static locales exist; unknown first segments fall through to the branded 404.
export const dynamicParams = false;

// Describes the site as it is: a contact form and a call request form, no analytics, no visitor cookies. Update it when one of those changes.
// Resend only receives anything when its key is set, read at build time like the rest of the page.
const emailCopy = !!process.env.RESEND_API_KEY;
const copy: Localized<LegalCopy> = {
  fr: {
    title: "Politique de confidentialité",
    description: "Quelles données ce site traite, pourquoi, combien de temps, et comment exercer vos droits.",
    sections: ({ profile: { email }, legal }) => [
      { title: "Responsable du traitement", body: <p>{legal.name}, éditeur de ce site.</p> },
      {
        title: "Quand vous me contactez",
        body: (
          <>
            <p>
              Le formulaire de contact recueille votre nom, votre e-mail, votre entreprise (facultatif), votre besoin, votre message,
              la langue du site et la date d’envoi. Pour limiter les envois abusifs, il enregistre aussi une empreinte chiffrée de votre
              adresse IP, jamais l’adresse elle-même. Ces informations sont conservées dans la base de données du site, hébergée par
              Supabase.
              Le formulaire de demande d’appel recueille votre nom, votre e-mail, votre téléphone et le créneau demandé. Ils sont
              conservés au même endroit et de la même façon.
              {emailCopy && " Une copie de votre demande (sans l’empreinte) m’est envoyée par e-mail via Resend, prestataire établi aux États-Unis."}
            </p>
            <p>
              Si vous m’écrivez (e-mail, WhatsApp, LinkedIn), je reçois les informations que vous me donnez : nom,
              coordonnées, contenu de votre message. Je m’en sers uniquement pour vous répondre et préparer un devis. Elles ne sont ni
              vendues ni utilisées pour de la prospection par des tiers.
            </p>
            <p>
              Elles sont conservées 3 ans au maximum après notre dernier échange, sauf obligation légale plus longue (factures, par
              exemple). WhatsApp et LinkedIn traitent aussi ces données selon leurs propres politiques.
            </p>
          </>
        ),
      },
      {
        title: "Quand vous naviguez sur le site",
        body: (
          <>
            <p>
              Ce site ne dépose aucun cookie de mesure d’audience ou de publicité. Si vous changez de thème, votre choix (clair ou sombre)
              est enregistré dans votre navigateur et ne m’est pas transmis.
            </p>
            <p>
              {legal.host.name}, qui diffuse ce site, traite les données techniques de connexion (adresse IP, date, page demandée) pour servir le
              site et le sécuriser. Ce prestataire est établi aux États-Unis : ces données peuvent être transférées hors de l’Union européenne.
            </p>
          </>
        ),
      },
      {
        title: "Vos droits",
        body: (
          <p>
            Vous pouvez demander l’accès à vos données, leur rectification, leur effacement, la limitation de leur traitement, leur
            portabilité, ou vous opposer à leur traitement en écrivant à <a href={`mailto:${email}`}>{email}</a>. Si la réponse ne vous
            convient pas, vous pouvez saisir la <a href="https://www.cnil.fr/fr/plaintes">CNIL</a>.
          </p>
        ),
      },
    ],
  },
  en: {
    title: "Privacy policy",
    description: "What data this website processes, why, for how long, and how to exercise your rights.",
    sections: ({ profile: { email }, legal }) => [
      { title: "Data controller", body: <p>{legal.name}, publisher of this website.</p> },
      {
        title: "When you contact me",
        body: (
          <>
            <p>
              The contact form collects your name, email, company (optional), what you need, your message, the language of the site and
              the date. To limit abuse, it also records a keyed fingerprint of your IP address, never the address itself. This is stored
              in the website’s database, hosted by Supabase.
              The call request form collects your name, email, phone number and the time you ask for. They are stored in the same place
              and in the same way.
              {emailCopy && " A copy of your request (without the fingerprint) is emailed to me through Resend, a provider based in the United States."}
            </p>
            <p>
              If you write to me (email, WhatsApp, LinkedIn), I receive what you give me: name, contact details, the content
              of your message. I only use it to answer you and prepare a quote. It is neither sold nor used for third-party marketing.
            </p>
            <p>
              It is kept for up to 3 years after our last exchange, unless the law requires longer (invoices, for example). WhatsApp
              and LinkedIn also process this data under their own policies.
            </p>
          </>
        ),
      },
      {
        title: "When you browse the site",
        body: (
          <>
            <p>
              This site sets no analytics or advertising cookies. If you switch themes, your choice (light or dark) is saved in your browser
              and is not sent to me.
            </p>
            <p>
              {legal.host.name}, which delivers this site, processes technical connection data (IP address, date, requested page) to serve and
              secure the site. It is based in the United States: this data may be transferred outside the European Union.
            </p>
          </>
        ),
      },
      {
        title: "Your rights",
        body: (
          <p>
            You can ask to access, correct, delete, restrict or export your data, or object to its processing, by writing to{" "}
            <a href={`mailto:${email}`}>{email}</a>. If the answer doesn’t satisfy you, you can lodge a complaint with the{" "}
            <a href="https://www.cnil.fr/en">CNIL</a>, the French data protection authority.
          </p>
        ),
      },
    ],
  },
};

type Props = { params: Promise<{ lang: Locale }> };

export async function generateMetadata({ params }: Props) {
  const { lang } = await params;
  return legalMetadata(lang, "privacy", copy[lang]);
}

export default async function Page({ params }: Props) {
  return <LegalPage lang={(await params).lang} page="privacy" copy={copy} />;
}
