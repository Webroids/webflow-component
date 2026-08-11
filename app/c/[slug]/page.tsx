import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import CodeBlock from "@/components/CodeBlock";
import CopyButton from "@/components/CopyButton";
import DeleteButton from "@/components/DeleteButton";
import { deleteComponent } from "@/app/actions";
import { previewUrl, supabase, type Component } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function Crumb({ children, href }: { children: React.ReactNode; href?: string }) {
  const cls =
    "rounded-full border border-[var(--border)] bg-dark-800 px-3 py-1 text-xs text-[var(--text-muted)]";
  return href ? (
    <Link href={href} className={`${cls} transition-colors hover:text-white`}>
      {children}
    </Link>
  ) : (
    <span className={`${cls} text-white`}>{children}</span>
  );
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const { data } = await supabase
    .from("components")
    .select("*")
    .eq("slug", slug)
    .is("deleted_at", null)
    .maybeSingle<Component>();

  if (!data) notFound();

  const image = previewUrl(data.preview_path);

  // Steps are numbered dynamically — a component with no CSS shouldn't show a gap.
  const steps: { label: string; code: string; lang: "css" | "javascript" | "html"; hint: string }[] =
    [];
  if (data.dependencies.trim())
    steps.push({
      label: "Dependencies",
      code: data.dependencies,
      lang: "html",
      hint: "Project Settings → Custom Code → Head, or the page's head.",
    });
  if (data.custom_css.trim())
    steps.push({
      label: "CSS",
      code: data.custom_css,
      lang: "css",
      hint: "Page settings → Head code, wrapped in <style> tags.",
    });
  if (data.custom_js.trim())
    steps.push({
      label: "JS",
      code: data.custom_js,
      lang: "javascript",
      hint: "Page settings → Before </body>, wrapped in <script> tags.",
    });

  return (
    <main className="mx-auto max-w-[1200px] px-6 pb-28 md:px-10">
      {/* top bar */}
      <div className="flex items-center justify-between gap-4 py-6">
        <nav className="flex flex-wrap items-center gap-2">
          <Crumb href="/">The Vault</Crumb>
          <span className="text-xs text-[var(--text-faint)]">›</span>
          {data.tags[0] ? (
            <>
              <Crumb>{data.tags[0]}</Crumb>
              <span className="text-xs text-[var(--text-faint)]">›</span>
            </>
          ) : null}
          <Crumb>{data.name}</Crumb>
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <Link
            href={`/c/${data.slug}/edit`}
            className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--text-muted)] transition-colors hover:border-white/40 hover:text-white"
          >
            Edit
          </Link>
          <DeleteButton id={data.id} name={data.name} action={deleteComponent} />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <h1 className="text-4xl md:text-5xl">{data.name}</h1>
        {data.status === "draft" ? (
          <span className="chip !border-amber-400/40 !bg-amber-400/10 !text-amber-300">Draft</span>
        ) : null}
      </div>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_260px]">
        {/* main column */}
        <div className="min-w-0">
          {image ? (
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[#191718]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image} alt={data.name} className="w-full" />
            </div>
          ) : null}

          <h2 className="mt-14 text-2xl">Documentation</h2>

          <section className="mt-6">
            <p className="text-sm text-[var(--text-muted)]">Step 1: Copy structure to Webflow</p>
            <CopyButton
              text={data.webflow_json}
              webflow
              label="Copy to Webflow"
              copiedLabel="Copied — paste on the canvas"
              className="mt-3 w-full rounded-xl border border-[var(--border)] bg-dark-800 px-4 py-3.5 text-sm font-medium transition-colors hover:border-white/30 hover:bg-dark-700"
            />
            <p className="mt-2 text-xs text-[var(--text-faint)]">
              Then paste onto the Webflow Designer canvas (⌘V).
            </p>
          </section>

          {steps.map((step, i) => (
            <section key={step.label} className="mt-10">
              <p className="text-sm text-[var(--text-muted)]">
                Step {i + 2}: Add {step.label}
              </p>
              <p className="mb-3 mt-1 text-xs text-[var(--text-faint)]">{step.hint}</p>
              <CodeBlock label={step.label} code={step.code} lang={step.lang} />
            </section>
          ))}

          {data.description.trim() ? (
            <section className="mt-16 border-t border-[var(--border)] pt-10">
              <h2 className="text-2xl">Implementation</h2>
              <div className="prose-doc mt-4">
                <Markdown>{data.description}</Markdown>
              </div>
            </section>
          ) : null}
        </div>

        {/* sidebar */}
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <h3 className="text-sm font-medium">Resource details</h3>

          <dl className="mt-4 space-y-2.5 text-xs">
            {[
              ["Published", formatDate(data.created_at)],
              ["Updated", formatDate(data.updated_at)],
              ["Status", data.status === "published" ? "Published" : "Draft"],
              ["Category", data.tags[0] ?? "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4">
                <dt className="text-[var(--text-faint)]">{k}</dt>
                <dd className="text-right text-[var(--text-muted)]">{v}</dd>
              </div>
            ))}
          </dl>

          {data.tags.length ? (
            <div className="mt-6 flex flex-wrap gap-1.5">
              {data.tags.map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </div>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
