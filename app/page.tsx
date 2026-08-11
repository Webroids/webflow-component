import Link from "next/link";
import ComponentGrid, { type GridItem } from "@/components/ComponentGrid";
import { previewUrl, supabase, type Component } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const { data, error } = await supabase
    .from("components")
    .select(
      "id, slug, name, description, tags, status, preview_path, webflow_json, created_at, updated_at"
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="mx-auto max-w-3xl p-8">
        <p className="surface p-4 text-sm text-red-300">Supabase error: {error.message}</p>
      </main>
    );
  }

  const items: GridItem[] = (data ?? []).map((c: Partial<Component> & { id: string }) => ({
    id: c.id,
    slug: c.slug!,
    name: c.name!,
    description: c.description ?? "",
    tags: c.tags ?? [],
    status: c.status!,
    previewUrl: previewUrl(c.preview_path ?? null),
    webflow_json: c.webflow_json!,
    created_at: c.created_at!,
    updated_at: c.updated_at!,
  }));

  return (
    <main className="mx-auto max-w-[1500px] px-6 pb-24 md:px-10">
      <div className="flex items-center justify-end gap-4 py-6">
        <Link
          href="/new"
          className="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-600"
        >
          + New component
        </Link>
      </div>

      <header className="pb-12 pt-14 text-center">
        <p className="text-sm text-[var(--text-muted)]">Hello Samuel 👋</p>
        <h1 className="mx-auto mt-4 max-w-2xl text-5xl md:text-6xl">
          Welcome to the
          <br />
          Component Vault
        </h1>
      </header>

      <ComponentGrid items={items} />
    </main>
  );
}
