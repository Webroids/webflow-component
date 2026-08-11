"use client";

import { useEffect, useRef, useState } from "react";

/**
 * One code path for all three inputs: ⌘V anywhere on the page, drag-and-drop,
 * or the file picker. The chosen File is written back into the real <input type="file">
 * via DataTransfer, so the normal form submission carries it.
 */
export default function ScreenshotInput({ existingUrl }: { existingUrl?: string | null }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(existingUrl ?? null);
  const [isNew, setIsNew] = useState(false);
  const [dragging, setDragging] = useState(false);

  function setFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    const dt = new DataTransfer();
    dt.items.add(file);
    if (inputRef.current) inputRef.current.files = dt.files;
    setPreview((old) => {
      if (old && isNew) URL.revokeObjectURL(old);
      return URL.createObjectURL(file);
    });
    setIsNew(true);
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent) {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith("image/")
      );
      const file = item?.getAsFile();
      if (file) {
        e.preventDefault();
        setFile(file);
      }
    }
    document.addEventListener("paste", onPaste);
    return () => document.removeEventListener("paste", onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew]);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) setFile(file);
      }}
      onClick={() => inputRef.current?.click()}
      className={`cursor-pointer overflow-hidden rounded-2xl border border-dashed p-3 text-center transition-colors ${
        dragging
          ? "border-white bg-dark-700"
          : "border-[var(--border-strong)] bg-dark-800 hover:border-white/40"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        name="screenshot"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            setPreview(URL.createObjectURL(file));
            setIsNew(true);
          }
        }}
      />

      {preview ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Preview" className="mx-auto max-h-64 rounded-lg" />
      ) : (
        <div className="py-10 text-sm text-neutral-500">
          Paste a screenshot (⌘V), drop an image, or click to pick a file
        </div>
      )}

      {preview ? (
        <p className="pt-2 text-xs text-neutral-600">
          {isNew ? "New image selected" : "Current image — paste or drop to replace"}
        </p>
      ) : null}
    </div>
  );
}
