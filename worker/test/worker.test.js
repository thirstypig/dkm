// Review-comment Worker. Runs in the root Vitest suite so CI covers it.
import { describe, it, expect } from "vitest";
import worker from "../src/index.js";
import { validThread, newestFirst } from "../src/lib.js";

const ORIGIN = "https://dkm.pasadenaworks.com";
const KEY = "test-review-key";
const fakeKV = (seed = {}) => {
  const store = new Map(Object.entries(seed));
  return { store, get: async k => store.get(k) ?? null, put: async (k, v) => { store.set(k, v); } };
};
const env = (kv = fakeKV(), extra = {}) => ({ COMMENTS: kv, ALLOWED_ORIGINS: ORIGIN, REVIEW_KEY: KEY, ...extra });
const req = (path, { method = "GET", body, origin = ORIGIN, key = KEY } = {}) => {
  const headers = { Origin: origin, "Content-Type": "application/json" };
  if (key !== null) headers.Authorization = `Bearer ${key}`;
  return new Request("https://dkm-review.example.workers.dev" + path, {
    method, headers,
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
};
const meta = { id: "1", createdAt: "2026-12-19T00:00:00.000Z" };

describe("auth", () => {
  it("refuses GET and POST with no key or a wrong key", async () => {
    for (const key of [null, "wrong", ""]) {
      expect((await worker.fetch(req("/comments?thread=home", { key }), env())).status, `GET ${key}`).toBe(401);
      const post = req("/comments", { method: "POST", key, body: { thread: "home", text: "hi" } });
      expect((await worker.fetch(post, env())).status, `POST ${key}`).toBe(401);
    }
  });

  it("accepts the right key", async () => {
    expect((await worker.fetch(req("/comments?thread=home"), env())).status).toBe(200);
  });

  it("fails closed when the secret is not set", async () => {
    const res = await worker.fetch(req("/comments?thread=home"), env(fakeKV(), { REVIEW_KEY: undefined }));
    expect(res.status).toBe(500);
  });
});

describe("CORS", () => {
  it("refuses other origins", async () => {
    expect((await worker.fetch(req("/comments?thread=home", { origin: "https://evil.example" }), env())).status).toBe(403);
  });

  it("preflight allows the Authorization header without a key", async () => {
    const res = await worker.fetch(req("/comments", { method: "OPTIONS", key: null }), env());
    expect(res.status).toBe(204);
    expect(res.headers.get("Access-Control-Allow-Headers")).toMatch(/Authorization/);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(ORIGIN);
  });
});

describe("threads", () => {
  it("accepts page paths", () => {
    for (const ok of ["home", "about", "blog/why-bookings-fail", "a/b/c"]) expect(validThread(ok), ok).toBe(true);
  });

  it("rejects anything else", () => {
    const bad = ["", "Home", "home ", "../x", "a:b", "a//b", "/home", "home/", "a/b/c/d", "a".repeat(121),
      "-x", "x-", "__proto__", null, 42];
    for (const t of bad) expect(validThread(t), String(t)).toBe(false);
  });
});

describe("storage", () => {
  it("GET returns newest first", async () => {
    const list = [
      { id: "a", text: "old", createdAt: "2026-12-01T00:00:00.000Z" },
      { id: "b", text: "new", createdAt: "2026-12-02T00:00:00.000Z" },
    ];
    const res = await worker.fetch(req("/comments?thread=about"), env(fakeKV({ about: JSON.stringify(list) })));
    expect((await res.json()).comments.map(c => c.id)).toEqual(["b", "a"]);
    expect(newestFirst(list)[0].id).toBe("b");
  });

  it("is read-only: refuses a new comment, even with the key, and changes nothing", async () => {
    const before = JSON.stringify([{ id: "a", text: "old", createdAt: meta.createdAt }]);
    const kv = fakeKV({ home: before });
    const res = await worker.fetch(req("/comments", { method: "POST", body: { thread: "home", text: "note" } }), env(kv));
    expect(res.status).toBe(410);
    expect((await res.json()).error).toMatch(/Nodding/);
    expect([...kv.store.entries()]).toEqual([["home", before]]);
  });

  it("rejects an invalid thread on GET", async () => {
    expect((await worker.fetch(req("/comments?thread=../x"), env())).status).toBe(400);
  });
});
