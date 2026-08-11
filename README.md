# Webflow Component Library

Private, single-user library for Webflow components. Save a component once (Webflow clipboard payload + custom CSS/JS + dependencies + screenshot + description), then re-use it with one click: copy → paste onto the Webflow Designer canvas.

Next.js 16 · Supabase (Postgres + Storage) · Tailwind v4.

## How the Webflow copy/paste works

Copying an element in the Webflow Designer puts this on the clipboard:

```json
{"type":"@webflow/XscpData","payload":{"nodes":[…],"styles":[…],"assets":[…]},"meta":{…}}
```

**The MIME type is `application/json`, not `text/plain`.** That single fact drives the whole implementation, in both directions:

- **Copying out (app → Webflow).** `navigator.clipboard.writeText()` only ever writes `text/plain`, and the Designer ignores it — the paste silently does nothing. The only way to put a custom MIME type on the clipboard from a browser is the legacy path: intercept the `copy` event and call `clipboardData.setData("application/json", …)`, then `document.execCommand("copy")`. Deprecated, still universally supported, and what every Webflow library (Relume, Flowbase, Osmo) does. `navigator.clipboard.write()` cannot substitute: the async Clipboard API only accepts `text/plain`, `text/html` and `image/png`, and rewrites anything else to a `web application/json` custom format that Webflow does not read.
- **Pasting in (Webflow → app).** A `<textarea>` only receives `text/plain`, so a copied Webflow element pastes in as **nothing**. The field reads `clipboardData.getData("application/json")` first and falls back to plain text.

Both live in [`lib/clipboard.ts`](lib/clipboard.ts). Note that `execCommand("copy")` needs real user activation — it only works inside a click handler, never from a `setTimeout` or the console.

The payload is stored **verbatim** (`text` column, never `jsonb` — round-tripping through jsonb reorders keys). No Webflow API, no OAuth, no Designer Extension. Needs HTTPS or localhost, both of which you have.

## Setup

### 1. Supabase

1. Create a project at [supabase.com](https://supabase.com) (free tier is enough).
2. SQL Editor → paste and run [`supabase/schema.sql`](supabase/schema.sql).
3. Storage → New bucket → name `previews`, **Public: on**.
4. Project Settings → API → copy the **Project URL** and the **`service_role`** key.

RLS is on with zero policies, so the anon key can read nothing. All access goes through the server with the service_role key.

### 2. Env

```bash
cp .env.example .env.local
```

Fill in:

| Var | Value |
|---|---|
| `SUPABASE_URL` | Project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (server-only, never exposed to the browser) |
| `ADMIN_PASSWORD` | the one password that unlocks the app |
| `AUTH_SECRET` | `openssl rand -hex 32` |

### 3. Run

```bash
npm run dev
```

## Deploy

Push to GitHub, import in Vercel, set the same four env vars. That's it.

## Adding a component

1. Select an element in the Webflow Designer → ⌘C.
2. `/new` → paste into the **Webflow component** field. The badge must go green (`✓ 14 nodes · 9 styles`) — that's the validation that you copied the right thing.
3. Take a screenshot → ⌘V anywhere on the form. Drag-drop and the file picker work too.
4. Fill in CSS / JS / dependencies / description (markdown) / tags.
5. Save as **Draft** or **Published**.

## Structure

```
app/
  page.tsx                 overview (server) → client-side search + tag filter
  c/[slug]/page.tsx        detail: preview, copy buttons, collapsible code
  c/[slug]/edit/page.tsx   edit
  new/page.tsx             create
  actions.ts               server actions: create / update / soft-delete
  api/login/route.ts       password → signed cookie
lib/
  supabase.ts              lazy service-role client + Component type
  webflow.ts               validateWebflowClipboard()
  auth.ts                  HMAC session cookie (Web Crypto, edge-safe)
proxy.ts                   route gate (Next 16's renamed middleware)
supabase/schema.sql
```

Delete is a **soft delete** (`deleted_at`) — nothing is ever actually lost.

## Later, if wanted

- `copy_count int default 0` + an increment on copy
- server-side `shiki` highlighting in `CodeBlock`
- live/animated previews (needs a separate hand-written HTML copy per component — the Webflow clipboard JSON is not renderable HTML)
