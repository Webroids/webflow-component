/**
 * Webflow's Designer paste handler reads the clipboard entry with MIME type
 * `application/json` — NOT `text/plain`. navigator.clipboard.writeText() only
 * ever writes text/plain, so a component copied that way is silently ignored
 * by the canvas.
 *
 * The only way to put a custom MIME type on the clipboard from a browser is the
 * legacy path: intercept the `copy` event and call clipboardData.setData().
 * Deprecated, still universally supported, and what every Webflow library
 * (Relume, Flowbase, Osmo, Libi) uses.
 *
 * navigator.clipboard.write() cannot replace it: the async Clipboard API only
 * accepts text/plain, text/html and image/png, and rewrites anything else to a
 * "web application/json" custom format that Webflow does not read.
 */
export function copyAsWebflowComponent(json: string): boolean {
  const handler = (event: ClipboardEvent) => {
    if (!event.clipboardData) return;
    // Webflow reads this one.
    event.clipboardData.setData("application/json", json);
    // Harmless, and makes the copy useful in a plain text editor too.
    event.clipboardData.setData("text/plain", json);
    event.preventDefault();
  };

  document.addEventListener("copy", handler, true);
  try {
    // execCommand('copy') is a no-op in some browsers unless something is
    // selected, so give it a throwaway selection. The listener above replaces
    // the payload before it reaches the clipboard.
    const scratch = document.createElement("textarea");
    scratch.value = " ";
    scratch.setAttribute("readonly", "");
    scratch.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    document.body.appendChild(scratch);

    const selection = document.getSelection();
    const previousRange = selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

    scratch.select();
    const ok = document.execCommand("copy");

    scratch.remove();
    if (previousRange && selection) {
      selection.removeAllRanges();
      selection.addRange(previousRange);
    }
    return ok;
  } finally {
    document.removeEventListener("copy", handler, true);
  }
}

/**
 * Copying an element in the Webflow Designer puts the payload on the clipboard
 * as `application/json`. A textarea only receives `text/plain`, which is why
 * pasting a copied Webflow element into a normal input can come out empty.
 * Read the JSON entry first and fall back to plain text.
 */
export function readWebflowPaste(event: React.ClipboardEvent | ClipboardEvent): string | null {
  const dt = (event as ClipboardEvent).clipboardData ??
    (event as React.ClipboardEvent).clipboardData;
  if (!dt) return null;

  const json = dt.getData("application/json");
  if (json && json.trim()) return json;

  const text = dt.getData("text/plain");
  return text && text.trim() ? text : null;
}
