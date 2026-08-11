"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import type { Component } from "@/lib/supabase";
import type { FormState } from "@/app/actions";
import ScreenshotInput from "./ScreenshotInput";
import WebflowPasteField from "./WebflowPasteField";

const codeField = "field h-40 resize-y font-mono text-xs";

function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-2">
      <span className="text-sm font-medium">{children}</span>
      {hint ? <p className="mt-0.5 text-xs text-[var(--text-faint)]">{hint}</p> : null}
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600 disabled:opacity-50"
    >
      {pending ? "Saving…" : "Save component"}
    </button>
  );
}

export default function ComponentForm({
  action,
  component,
  previewUrl,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  component?: Component;
  previewUrl?: string | null;
}) {
  const [state, formAction] = useActionState<FormState, FormData>(action, null);

  return (
    <form action={formAction} className="space-y-10">
      {component ? <input type="hidden" name="id" value={component.id} /> : null}

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <Label>Name</Label>
          <input
            name="name"
            required
            defaultValue={component?.name}
            placeholder="Stacking Cards 3D (CSS)"
            className="field"
          />

          <div className="mt-6">
            <Label hint="Comma separated. The first tag doubles as the category.">Tags</Label>
            <input
              name="tags"
              defaultValue={component?.tags.join(", ")}
              placeholder="scroll animations, css, cards"
              className="field"
            />
          </div>
        </div>

        <div>
          <Label hint="Paste (⌘V), drop, or click to pick a file.">Preview image</Label>
          <ScreenshotInput existingUrl={previewUrl} />
        </div>
      </div>

      <WebflowPasteField defaultValue={component?.webflow_json} />

      <div>
        <Label hint="Markdown. Shown as the Implementation section.">Description</Label>
        <textarea
          name="description"
          defaultValue={component?.description}
          placeholder="What it does, how it works, which variables to tune."
          className="field h-32 resize-y"
        />
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <Label>Custom CSS</Label>
          <textarea name="custom_css" defaultValue={component?.custom_css} className={codeField} />
        </div>
        <div>
          <Label>Custom JS</Label>
          <textarea name="custom_js" defaultValue={component?.custom_js} className={codeField} />
        </div>
      </div>

      <div>
        <Label hint="External libraries — kept separate so they get their own copy button.">
          Dependencies
        </Label>
        <textarea
          name="dependencies"
          defaultValue={component?.dependencies}
          placeholder="<script src='https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js'></script>"
          className="field h-24 resize-y font-mono text-xs"
        />
      </div>

      {state?.error ? (
        <p className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {state.error}
        </p>
      ) : null}

      <div className="flex items-center gap-4 border-t border-[var(--border)] pt-6">
        <SubmitButton />

        <select
          name="status"
          defaultValue={component?.status ?? "draft"}
          className="rounded-full border border-[var(--border)] bg-dark-800 px-4 py-2.5 text-sm outline-none"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
        </select>

        <Link
          href={component ? `/c/${component.slug}` : "/"}
          className="text-sm text-[var(--text-faint)] transition-colors hover:text-white"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
