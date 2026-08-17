export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; missing?: string }>;
}) {
  const { error, next, missing } = await searchParams;

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <form action="/api/login" method="post" className="w-full max-w-sm text-center">
        <h1 className="text-4xl">The Vault</h1>
        <p className="mt-3 text-sm text-[var(--text-muted)]">Private component library.</p>

        <input type="hidden" name="next" value={next ?? "/"} />
        <input
          type="password"
          name="password"
          autoFocus
          required
          placeholder="Password"
          className="field mt-8 text-center"
        />
        {error === "config" ? (
          <p className="mt-3 rounded-xl border border-amber-400/40 bg-amber-400/10 px-4 py-3 text-left text-sm text-amber-300">
            Server not configured — missing environment variable
            {missing?.includes(",") ? "s" : ""}: <strong>{missing}</strong>. Set{" "}
            {missing?.includes(",") ? "them" : "it"} in Vercel → Settings → Environment Variables
            (Production), then redeploy.
          </p>
        ) : error ? (
          <p className="mt-3 text-sm text-red-400">Wrong password.</p>
        ) : null}

        <button
          type="submit"
          className="mt-4 w-full rounded-full bg-brand-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-600"
        >
          Unlock
        </button>
      </form>
    </main>
  );
}
