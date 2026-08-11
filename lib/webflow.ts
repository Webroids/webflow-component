export type ClipboardCheck =
  | { ok: true; nodes: number; styles: number; assets: number }
  | { ok: false; error: string };

/**
 * Webflow's Designer copy/paste rides on plain text. Copying an element puts a
 * JSON string on the clipboard shaped like:
 *   {"type":"@webflow/XscpData","payload":{nodes,styles,assets,ix1,ix2},"meta":{…}}
 * We only parse it to validate — the raw string is what gets stored and handed back.
 */
export function validateWebflowClipboard(raw: string): ClipboardCheck {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: "Empty" };

  let data: unknown;
  try {
    data = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: "Not valid JSON — copy an element in the Webflow Designer first" };
  }

  const d = data as { type?: string; payload?: Record<string, unknown[]> };
  if (d?.type !== "@webflow/XscpData") {
    return { ok: false, error: "Not a Webflow component (missing @webflow/XscpData)" };
  }

  return {
    ok: true,
    nodes: d.payload?.nodes?.length ?? 0,
    styles: d.payload?.styles?.length ?? 0,
    assets: d.payload?.assets?.length ?? 0,
  };
}
