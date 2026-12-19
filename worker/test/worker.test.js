// Review-comment Worker. Runs in the root Vitest suite so CI covers it.
import { describe, it, expect } from "vitest";
import worker from "../src/index.js";
import { validThread, parseComment, newestFirst, MAX_TEXT, MAX_NAME, MAX_PER_THREAD } from "../src/lib.js";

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
    const post = req("/comments", { method: "POST", body: { thread: "home", text: "hi" } });
    expect((await worker.fetch(post, env())).status).toBe(201);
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

describe("parseComment", () => {
  it("trims, rejects empty and over-long text", () => {
    expect(parseComment({ thread: "home", text: "  hi \n" }, meta).comment.text).toBe("hi");
    expect(parseComment({ thread: "home", text: "   " }, meta).error).toMatch(/empty/);
    expect(parseComment({ thread: "home", text: 5 }, meta).error).toMatch(/empty/);
    expect(parseComment({ thread: "home", text: "x".repeat(MAX_TEXT + 1) }, meta).error).toMatch(/longer/);
    expect(parseComment({ thread: "home", text: "x".repeat(MAX_TEXT) }, meta).comment).toBeTruthy();
  });

  it("needs both pin coordinates, 0–100, and a band", () => {
    const pin = { thread: "home", text: "t", xPercent: 10, yPercent: 20, band: "phone" };
    expect(parseComment(pin, meta).comment).toMatchObject({ xPercent: 10, yPercent: 20, band: "phone" });
    expect(parseComment({ ...pin, yPercent: undefined }, meta).error).toMatch(/both/);
    expect(parseComment({ ...pin, xPercent: 101 }, meta).error).toMatch(/0–100/);
    expect(parseComment({ ...pin, band: undefined }, meta).error).toMatch(/band/);
    expect(parseComment({ ...pin, band: "watch" }, meta).error).toMatch(/band/);
  });

  it("rejects a band without a pin", () => {
    expect(parseComment({ thread: "home", text: "t", band: "desktop" }, meta).error).toMatch(/band/);
  });

  it("keeps an optional trimmed name up to the cap", () => {
    expect(parseComment({ thread: "home", text: "t", name: " Donyell " }, meta).comment.name).toBe("Donyell");
    expect(parseComment({ thread: "home", text: "t", name: "  " }, meta).comment.name).toBeUndefined();
    expect(parseComment({ thread: "home", text: "t", name: "x".repeat(MAX_NAME + 1) }, meta).error).toMatch(/name/i);
    expect(parseComment({ thread: "home", text: "t", name: 7 }, meta).error).toMatch(/name/i);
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

  it("POST stores under its own thread", async () => {
    const kv = fakeKV();
    const res = await worker.fetch(req("/comments", { method: "POST", body: { thread: "blog/x", text: "note" } }), env(kv));
    expect(res.status).toBe(201);
    expect(JSON.parse(kv.store.get("blog/x"))[0].text).toBe("note");
    expect([...kv.store.keys()]).toEqual(["blog/x"]);
  });

  it("refuses past the per-thread cap", async () => {
    const full = Array.from({ length: MAX_PER_THREAD }, (_, i) => ({ id: String(i), text: "x", createdAt: meta.createdAt }));
    const res = await worker.fetch(req("/comments", { method: "POST", body: { thread: "home", text: "one more" } }),
      env(fakeKV({ home: JSON.stringify(full) })));
    expect(res.status).toBe(409);
  });

  it("rejects an invalid thread on GET", async () => {
    expect((await worker.fetch(req("/comments?thread=../x"), env())).status).toBe(400);
  });
});
