"use client";

import { useState } from "react";
import { validateWebflowClipboard } from "@/lib/webflow";
import { readWebflowPaste } from "@/lib/clipboard";

export default function WebflowPasteField({ defaultValue = "" }: { defaultValue?: string }) {
  const [value, setValue] = useState(defaultValue);
  const check = value.trim() ? validateWebflowClipboard(value) : null;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">Webflow component</span>
        {check ? (
          check.ok ? (
            <span className="text-xs text-emerald-400">
              ✓ {check.nodes} nodes · {check.styles} styles
              {check.assets ? ` · ${check.assets} assets` : ""}
            </span>
          ) : (
            <span className="text-xs text-red-400">{check.error}</span>
          )
        ) : (
          <span className="text-xs text-[var(--text-faint)]">
            Copy an element in Webflow, paste here
          </span>
        )}
      </div>

      <textarea
        name="webflow_json"
        required
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onPaste={(e) => {
          // Webflow puts the element on the clipboard as `application/json`.
          // A textarea would only receive `text/plain` — often empty — so read
          // the JSON entry explicitly and insert it ourselves.
          const payload = readWebflowPaste(e);
          if (payload) {
            e.preventDefault();
            setValue(payload);
          }
        }}
        spellCheck={false}
        placeholder='{"type":"@webflow/XscpData","payload":{…}}'
        className={`field h-28 resize-y font-mono text-xs ${
          check && !check.ok ? "!border-red-500/50" : ""
        }`}
      />
    </div>
  );
}
