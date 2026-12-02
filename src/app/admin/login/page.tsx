import { sendMagicLink } from "./actions";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const { sent, error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-2xl font-bold">Connexion</h1>
      <div role="status" className="text-sm">
        {sent && <p>Si cette adresse est autorisée, un lien de connexion vient d’être envoyé. Ouvre-le dans ce navigateur.</p>}
        {error && <p className="text-destructive">Lien invalide ou expiré. Demande un nouveau lien.</p>}
      </div>
      <form action={sendMagicLink} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-md border bg-background px-3 py-2"
          />
        </div>
        <button type="submit" className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground">
          Recevoir un lien de connexion
        </button>
      </form>
    </div>
  );
}
