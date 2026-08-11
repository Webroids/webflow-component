import Link from "next/link";
import { notFound } from "next/navigation";
import ComponentForm from "@/components/ComponentForm";
import { updateComponent } from "@/app/actions";
import { previewUrl, supabase, type Component } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function EditComponentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const { data } = await supabase
    .from("components")
    .select("*")
    .eq("slug", slug)
    .is("deleted_at", null)
    .maybeSingle<Component>();

  if (!data) notFound();

  return (
    <main className="mx-auto max-w-4xl px-6 pb-28 md:px-10">
      <div className="flex items-center gap-2 py-6">
        <Link
          href="/"
          className="rounded-full border border-[var(--border)] bg-dark-800 px-3 py-1 text-xs text-[var(--text-muted)] transition-colors hover:text-white"
        >
          The Vault
        </Link>
        <span className="text-xs text-[var(--text-faint)]">›</span>
        <Link
          href={`/c/${data.slug}`}
          className="rounded-full border border-[var(--border)] bg-dark-800 px-3 py-1 text-xs text-[var(--text-muted)] transition-colors hover:text-white"
        >
          {data.name}
        </Link>
      </div>

      <h1 className="mb-10 mt-6 text-4xl">Edit component</h1>

      <ComponentForm
        action={updateComponent}
        component={data}
        previewUrl={previewUrl(data.preview_path)}
      />
    </main>
  );
}
