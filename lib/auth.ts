// Single-password auth. Web Crypto only, so this works in the Edge runtime
// (proxy.ts) and in Node (route handlers) without changes.

export const SESSION_COOKIE = "wfc_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("Missing AUTH_SECRET");
  return s;
}

async function hmac(message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Cookie value: `<issuedAtMs>.<hmac(issuedAtMs)>` */
export async function createSessionToken(): Promise<{ value: string; maxAge: number }> {
  const issued = String(Date.now());
  return { value: `${issued}.${await hmac(issued)}`, maxAge: MAX_AGE_SECONDS };
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [issued, sig] = token.split(".");
  if (!issued || !sig) return false;

  const age = Date.now() - Number(issued);
  if (!Number.isFinite(age) || age < 0 || age > MAX_AGE_SECONDS * 1000) return false;

  const expected = await hmac(issued);
  if (expected.length !== sig.length) return false;

  // constant-time compare
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

/** Which required env vars are missing. Empty array means the server is configured. */
export function missingAuthEnv(): string[] {
  return ["ADMIN_PASSWORD", "AUTH_SECRET"].filter((name) => !process.env[name]);
}

export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) throw new Error("Missing ADMIN_PASSWORD");
  if (input.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ input.charCodeAt(i);
  return diff === 0;
}
