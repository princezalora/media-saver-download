import assert from "node:assert/strict";
import test from "node:test";
import { onRequest as resolveMedia } from "../functions/api/meta/media.js";
import { onRequest as downloadMedia } from "../functions/api/meta/download.js";
import { parseOwnedMediaUrl, seal, setCookie } from "../functions/_shared/meta.js";

const env = {
  META_APP_ID: "test-app",
  META_APP_SECRET: "test-secret",
  META_REDIRECT_URI: "https://savemedia.download/api/meta/auth",
  META_SESSION_SECRET: "test-session-secret-with-at-least-32-characters",
  META_GRAPH_VERSION: "v27.0"
};

async function makeSessionCookie() {
  const value = await seal({
    accessToken: "test-user-token",
    userId: "user-1",
    expiresAt: Date.now() + 60_000
  }, env);
  return setCookie("meta_session", value, 60);
}

test("only accepts HTTPS Instagram and Facebook media URLs", () => {
  assert.equal(parseOwnedMediaUrl("https://www.instagram.com/p/example/").hostname, "www.instagram.com");
  assert.equal(parseOwnedMediaUrl("https://www.facebook.com/watch/?v=123").hostname, "www.facebook.com");
  assert.equal(parseOwnedMediaUrl("https://facebook.com.example.org/watch/?v=123"), null);
  assert.equal(parseOwnedMediaUrl("http://www.facebook.com/watch/?v=123"), null);
});

test("requires a connected Meta session before resolving media", async () => {
  const response = await resolveMedia({
    request: new Request("https://savemedia.download/api/meta/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://www.facebook.com/watch/?v=123" })
    }),
    env
  });
  assert.equal(response.status, 401);
  assert.match((await response.json()).error, /Connect your Meta account/);
});

test("resolves and streams only a Facebook Page-owned video", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.hostname === "graph.facebook.com" && url.pathname.endsWith("/me/accounts")) {
      return Response.json({ data: [{ id: "page-1", name: "Authorized Page" }] });
    }
    if (url.hostname === "graph.facebook.com" && url.pathname.endsWith("/123456")) {
      return Response.json({
        id: "123456",
        source: "https://video.xx.fbcdn.net/owner-video.mp4",
        from: { id: "page-1" }
      });
    }
    if (url.hostname === "video.xx.fbcdn.net") {
      const response = new Response("video bytes", { headers: { "Content-Type": "video/mp4" } });
      Object.defineProperty(response, "url", { value: url.href });
      return response;
    }
    throw new Error(`Unexpected test request: ${url.href}`);
  };

  const cookie = await makeSessionCookie();
  const resolveResponse = await resolveMedia({
    request: new Request("https://savemedia.download/api/meta/media", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ url: "https://www.facebook.com/watch/?v=123456" })
    }),
    env
  });
  assert.equal(resolveResponse.status, 200);
  const result = await resolveResponse.json();
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].format, "MP4");
  assert.equal(result.items[0].downloadUrl.includes("fbcdn.net"), false);

  const downloadResponse = await downloadMedia({
    request: new Request(`https://savemedia.download${result.items[0].downloadUrl}`, { headers: { Cookie: cookie } }),
    env
  });
  assert.equal(downloadResponse.status, 200);
  assert.match(downloadResponse.headers.get("Content-Disposition"), /attachment/);
  assert.equal(await downloadResponse.text(), "video bytes");
});

test("resolves an Instagram post only through a connected professional account", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.pathname.endsWith("/me/accounts")) {
      return Response.json({ data: [{ id: "page-1", instagram_business_account: { id: "ig-1" } }] });
    }
    if (url.pathname.endsWith("/ig-1/media")) {
      return Response.json({
        data: [{
          id: "media-1",
          shortcode: "ABC123",
          media_type: "VIDEO",
          media_url: "https://scontent.cdninstagram.com/owner-reel.mp4",
          permalink: "https://www.instagram.com/reel/ABC123/"
        }]
      });
    }
    throw new Error(`Unexpected test request: ${url.href}`);
  };

  const cookie = await makeSessionCookie();
  const response = await resolveMedia({
    request: new Request("https://savemedia.download/api/meta/media", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ url: "https://www.instagram.com/reel/ABC123/" })
    }),
    env
  });
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.platform, "Instagram");
  assert.equal(result.items[0].format, "MP4");
});

test("refuses Facebook videos that are not owned by a connected Page", async (t) => {
  const originalFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = originalFetch; });
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.pathname.endsWith("/me/accounts")) return Response.json({ data: [{ id: "page-1" }] });
    if (url.pathname.endsWith("/123456")) {
      return Response.json({ id: "123456", source: "https://video.xx.fbcdn.net/video.mp4", from: { id: "someone-else" } });
    }
    throw new Error(`Unexpected test request: ${url.href}`);
  };

  const cookie = await makeSessionCookie();
  const response = await resolveMedia({
    request: new Request("https://savemedia.download/api/meta/media", {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ url: "https://www.facebook.com/watch/?v=123456" })
    }),
    env
  });
  assert.equal(response.status, 403);
  assert.match((await response.json()).error, /not owned/);
});
