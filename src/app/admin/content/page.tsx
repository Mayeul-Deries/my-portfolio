import { requireAdmin } from "@/lib/admin";
import { loadContent } from "../_components/data";
import { CollectionList, Panel } from "../_components/Panel";

export default async function ContentHub() {
  await requireAdmin();
  const content = await loadContent();

  return (
    <div className="space-y-5">
      <h1 className="text-[1.75rem] font-bold lg:text-4xl">Contenu</h1>
      <Panel className="max-w-2xl">
        <CollectionList content={content} />
      </Panel>
    </div>
  );
}
