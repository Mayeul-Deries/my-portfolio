import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { signIn } from "./actions";

const inputClass = "h-12 w-full rounded-md border border-input bg-card px-3 text-base";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-8">
      <Card className="w-full max-w-sm gap-6 p-6">
        <div className="flex items-center gap-3">
          <Image src="/brand/logo-mark.svg" alt="" width={28} height={28} unoptimized className="dark:hidden" />
          <Image src="/brand/logo-mark-dark.svg" alt="" width={28} height={28} unoptimized className="hidden dark:block" />
          <h1 className="text-2xl font-bold">Connexion</h1>
        </div>
        <p role="alert" id="login-error" className="text-sm text-destructive empty:hidden">
          {error && "Email ou mot de passe incorrect."}
        </p>
        <form action={signIn} className="space-y-4" aria-describedby={error ? "login-error" : undefined}>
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
            <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
          </div>
          <Button type="submit" size="lg" className="w-full">
            Se connecter
          </Button>
        </form>
      </Card>
    </main>
  );
}
