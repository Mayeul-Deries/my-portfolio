import { AppWindow, Globe, LayoutDashboard, Workflow } from "lucide-react";
import type { ServiceIcon as Name } from "@/lib/schemas";

export const serviceIconLabels: Record<Name, [string, typeof Globe]> = {
  globe: ["Globe (site)", Globe],
  "layout-dashboard": ["Tableau de bord", LayoutDashboard],
  workflow: ["Flux (automatisation)", Workflow],
  "app-window": ["Fenêtre (application)", AppWindow],
};

export function ServiceIcon({ name }: { name: Name }) {
  const Icon = serviceIconLabels[name]?.[1] ?? Globe;
  return <Icon aria-hidden="true" className="size-5" />;
}
