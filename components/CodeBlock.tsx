import { codeToHtml } from "shiki";
import CopyButton from "./CopyButton";

export default async function CodeBlock({
  label,
  code,
  lang,
  defaultOpen = true,
}: {
  label: string;
  code: string;
  lang: "css" | "javascript" | "html";
  defaultOpen?: boolean;
}) {
  if (!code.trim()) return null;

  const lineCount = code.trim().split("\n").length;

  const html = await codeToHtml(code.trim(), {
    lang,
    theme: "github-dark-default",
  });

  return (
    <details
      open={defaultOpen}
      className="group overflow-hidden rounded-xl border border-[var(--border)] bg-[#191718]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border-b border-transparent px-4 py-2.5 group-open:border-[var(--border)]">
        <span className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <span className="transition-transform group-open:rotate-90">›</span>
          <span className="font-medium uppercase tracking-wide">{label}</span>
          <span className="text-[var(--text-faint)]">
            {lineCount} {lineCount === 1 ? "line" : "lines"}
          </span>
        </span>
        <CopyButton
          text={code}
          className="rounded-md px-2 py-1 text-xs text-[var(--text-muted)] transition-colors hover:bg-white/8 hover:text-white"
        />
      </summary>

      <div className="shiki-wrap" dangerouslySetInnerHTML={{ __html: html }} />
    </details>
  );
}
