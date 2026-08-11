"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { PREVIEW_BUCKET, supabase, type Component } from "@/lib/supabase";
import { validateWebflowClipboard } from "@/lib/webflow";
import { parseTags, slugify } from "@/lib/slug";

export type FormState = { error?: string } | null;

async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = base || "component";
  for (let i = 0; i < 50; i++) {
    const candidate = i === 0 ? root : `${root}-${i + 1}`;
    const { data } = await supabase
      .from("components")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    if (!data || data.id === ignoreId) return candidate;
  }
  return `${root}-${Date.now()}`;
}

async function uploadPreview(file: File | null): Promise<string | null> {
  if (!file || file.size === 0) return null;
  if (!file.type.startsWith("image/")) throw new Error("Preview must be an image");

  const ext = (file.type.split("/")[1] || "png").replace("jpeg", "jpg").split("+")[0];
  const path = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage
    .from(PREVIEW_BUCKET)
    .upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false });

  if (error) throw new Error(`Preview upload failed: ${error.message}`);
  return path;
}

function readFields(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    description: String(formData.get("description") ?? ""),
    tags: parseTags(String(formData.get("tags") ?? "")),
    webflow_json: String(formData.get("webflow_json") ?? "").trim(),
    custom_css: String(formData.get("custom_css") ?? ""),
    custom_js: String(formData.get("custom_js") ?? ""),
    dependencies: String(formData.get("dependencies") ?? ""),
    status: formData.get("status") === "published" ? ("published" as const) : ("draft" as const),
    screenshot: (formData.get("screenshot") as File | null) ?? null,
  };
}

export async function createComponent(_prev: FormState, formData: FormData): Promise<FormState> {
  const f = readFields(formData);
  if (!f.name) return { error: "Name is required" };

  const check = validateWebflowClipboard(f.webflow_json);
  if (!check.ok) return { error: `Webflow component: ${check.error}` };

  let preview_path: string | null;
  try {
    preview_path = await uploadPreview(f.screenshot);
  } catch (e) {
    return { error: (e as Error).message };
  }

  const slug = await uniqueSlug(slugify(f.name));
  const { error } = await supabase.from("components").insert({
    slug,
    name: f.name,
    description: f.description,
    tags: f.tags,
    webflow_json: f.webflow_json,
    custom_css: f.custom_css,
    custom_js: f.custom_js,
    dependencies: f.dependencies,
    preview_path,
    status: f.status,
  });
  if (error) return { error: error.message };

  revalidatePath("/");
  redirect(`/c/${slug}`);
}

export async function updateComponent(_prev: FormState, formData: FormData): Promise<FormState> {
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing id" };

  const f = readFields(formData);
  if (!f.name) return { error: "Name is required" };

  const check = validateWebflowClipboard(f.webflow_json);
  if (!check.ok) return { error: `Webflow component: ${check.error}` };

  const { data: existing } = await supabase
    .from("components")
    .select("slug, preview_path")
    .eq("id", id)
    .single<Pick<Component, "slug" | "preview_path">>();
  if (!existing) return { error: "Component not found" };

  let preview_path = existing.preview_path;
  try {
    const uploaded = await uploadPreview(f.screenshot);
    if (uploaded) {
      if (existing.preview_path) {
        await supabase.storage.from(PREVIEW_BUCKET).remove([existing.preview_path]);
      }
      preview_path = uploaded;
    }
  } catch (e) {
    return { error: (e as Error).message };
  }

  const slug =
    slugify(f.name) === existing.slug
      ? existing.slug
      : await uniqueSlug(slugify(f.name), id);

  const { error } = await supabase
    .from("components")
    .update({
      slug,
      name: f.name,
      description: f.description,
      tags: f.tags,
      webflow_json: f.webflow_json,
      custom_css: f.custom_css,
      custom_js: f.custom_js,
      dependencies: f.dependencies,
      preview_path,
      status: f.status,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/");
  revalidatePath(`/c/${slug}`);
  redirect(`/c/${slug}`);
}

/** Soft delete — the row stays, so nothing is ever lost by a misclick. */
export async function deleteComponent(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  await supabase
    .from("components")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);

  revalidatePath("/");
  redirect("/");
}
