import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Server-only client. Uses the service_role key, which bypasses RLS.
// Never import this from a "use client" file.
//
// Created lazily so that a missing env var fails at request time with a clear
// message instead of blowing up `next build`.
let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY — copy .env.example to .env.local and fill it in."
    );
  }

  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export const supabase = new Proxy({} as SupabaseClient, {
  get(_target, prop: keyof SupabaseClient) {
    const value = getClient()[prop];
    return typeof value === "function" ? value.bind(getClient()) : value;
  },
});

export const PREVIEW_BUCKET = "previews";

export function previewUrl(path: string | null): string | null {
  if (!path) return null;
  return supabase.storage.from(PREVIEW_BUCKET).getPublicUrl(path).data.publicUrl;
}

export type Component = {
  id: string;
  slug: string;
  name: string;
  description: string;
  tags: string[];
  webflow_json: string;
  custom_css: string;
  custom_js: string;
  dependencies: string;
  preview_path: string | null;
  status: "draft" | "published";
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};
