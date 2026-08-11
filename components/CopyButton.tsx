"use client";

import { useState } from "react";
import { copyAsWebflowComponent } from "@/lib/clipboard";

export default function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  className = "",
  webflow = false,
  onCopied,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  className?: string;
  /** Put the payload on the clipboard as `application/json` so the Webflow Designer accepts the paste. */
  webflow?: boolean;
  onCopied?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (webflow) {
      copyAsWebflowComponent(text);
      setCopied(true);
      onCopied?.();
      setTimeout(() => setCopied(false), 2000);
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for non-secure contexts (e.g. http://192.168.x.x during dev)
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    onCopied?.();
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? `${copiedLabel} ✓` : label}
    </button>
  );
}
