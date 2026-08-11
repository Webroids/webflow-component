import Link from "next/link";
import ComponentForm from "@/components/ComponentForm";
import { createComponent } from "@/app/actions";

export default function NewComponentPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 pb-28 md:px-10">
      <div className="flex items-center justify-between gap-4 py-6">
        <Link
          href="/"
          className="rounded-full border border-[var(--border)] bg-dark-800 px-3 py-1 text-xs text-[var(--text-muted)] transition-colors hover:text-white"
        >
          ← The Vault
        </Link>
      </div>

      <h1 className="mb-10 mt-6 text-4xl">New component</h1>

      <ComponentForm action={createComponent} />
    </main>
  );
}
