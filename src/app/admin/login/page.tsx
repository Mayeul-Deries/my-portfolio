import { signIn } from "./actions";

const inputClass = "w-full rounded-md border border-input bg-background px-3 py-2";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="mx-auto max-w-sm space-y-6">
      <h1 className="text-2xl font-bold">Connexion</h1>
      <p role="status" className="text-sm text-destructive">
        {error && "Email ou mot de passe incorrect."}
      </p>
      <form action={signIn} className="space-y-4">
        <div className="space-y-1">
          <label htmlFor="email" className="block text-sm font-medium">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="username" className={inputClass} />
        </div>
        <div className="space-y-1">
          <label htmlFor="password" className="block text-sm font-medium">
            Mot de passe
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className={inputClass}
          />
        </div>
        <button type="submit" className="w-full rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground">
          Se connecter
        </button>
      </form>
    </div>
  );
}
