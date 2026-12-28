"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { setAvailability } from "./actions";

export function AvailabilitySwitch({ available, texts }: { available: boolean; texts: { available: string; unavailable: string } }) {
  const [on, setOn] = useOptimistic(available);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  return (
    <Card variant="featured" className="justify-between gap-3 border border-transparent p-5 lg:col-span-4">
      <div>
        <h2 className="text-xl font-bold">Disponibilité</h2>
        <p className="mt-1 text-sm text-foreground">Le site affiche « {on ? texts.available : texts.unavailable} ».</p>
      </div>
      <Switch
        checked={on}
        aria-busy={pending}
        onChange={(e) => {
          const next = e.target.checked;
          startTransition(async () => {
            setOn(next);
            setError((await setAvailability(next).catch(() => "Changement impossible, réessaie.")) ?? "");
          });
        }}
      >
        {on ? "Disponible" : "Complet"}
      </Switch>
      <p role="alert" className="text-sm text-destructive empty:hidden">
        {error}
      </p>
    </Card>
  );
}
