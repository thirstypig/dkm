// Reviewer-only comments for the live site (https://dkm.pasadenaworks.com).
//
//   GET  /comments?thread=blog/x  → { comments: [...] } newest first
//   POST /comments {thread, text, name?, xPercent?, yPercent?, band?} → { comment }
//
// Every request needs `Authorization: Bearer <REVIEW_KEY>`, a Worker secret
// (`wrangler secret put REVIEW_KEY`). The site is public, so the key is never
// in the page's JS: the reviewer types it once in the overlay.
// KV key = thread id, value = JSON array of comments.

import { validThread, parseComment, newestFirst, sameKey, MAX_BODY, MAX_PER_THREAD } from "./lib.js";

function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
  if (!allowed.includes(origin)) return null;
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

const json = (data, status, headers) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });

async function readList(env, thread) {
  const raw = await env.COMMENTS.get(thread);
  if (!raw) return [];
  try { const list = JSON.parse(raw); return Array.isArray(list) ? list : []; } catch { return []; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = cors(request.headers.get("Origin") || "", env);
    // Browsers from any other origin get no CORS headers and are refused outright.
    // That stops other sites, not curl: the key check below is what guards the data.
    if (!corsHeaders) return json({ error: "Origin not allowed" }, 403);
    if (url.pathname !== "/comments") return json({ error: "Not found" }, 404, corsHeaders);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });

    if (!env.REVIEW_KEY) {
      console.error("[dkm-review] REVIEW_KEY secret is not set");
      return json({ error: "Review is not configured" }, 500, corsHeaders);
    }
    const auth = request.headers.get("Authorization") || "";
    const key = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!key || !sameKey(key, env.REVIEW_KEY)) {
      console.warn("[dkm-review] refused: bad key", request.method);
      return json({ error: "Wrong passphrase" }, 401, corsHeaders);
    }

    if (request.method === "GET") {
      const thread = url.searchParams.get("thread");
      if (!validThread(thread)) return json({ error: "Invalid thread" }, 400, corsHeaders);
      return json({ comments: newestFirst(await readList(env, thread)) }, 200, corsHeaders);
    }

    if (request.method === "POST") {
      const raw = await request.text();
      if (raw.length > MAX_BODY) return json({ error: "Request too large" }, 413, corsHeaders);
      let body;
      try { body = JSON.parse(raw); } catch { return json({ error: "Body must be JSON" }, 400, corsHeaders); }
      const { comment, error } = parseComment(body, { id: crypto.randomUUID(), createdAt: new Date().toISOString() });
      if (error) return json({ error }, 400, corsHeaders);
      // Read-modify-write is not atomic in KV: two posts in the same instant can
      // drop one. Fine for a handful of reviewers; use a Durable Object if not.
      const list = await readList(env, body.thread);
      if (list.length >= MAX_PER_THREAD) return json({ error: "This page has too many comments" }, 409, corsHeaders);
      list.push(comment);
      await env.COMMENTS.put(body.thread, JSON.stringify(list));
      console.log("[dkm-review] comment added", body.thread);
      return json({ comment }, 201, corsHeaders);
    }

    return json({ error: "Method not allowed" }, 405, { ...corsHeaders, Allow: "GET, POST, OPTIONS" });
  },
};
