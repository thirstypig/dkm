// Helpers for the retired review Worker. Kept apart from index.js because the
// Workers runtime accepts only handlers as named exports of the main module.

// Thread = the page path without slashes ("home" for "/"): lowercase slug
// segments, at most three deep. This regex is the only thing between a request
// and the rest of the namespace, so keep it strict.
export const THREAD_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*){0,2}$/;
export const MAX_THREAD = 120;

export function validThread(t) {
  return typeof t === "string" && t.length <= MAX_THREAD && THREAD_RE.test(t);
}

export const newestFirst = list => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

// Constant-time string compare, so response timing does not leak the key.
export function sameKey(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const enc = new TextEncoder();
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}
