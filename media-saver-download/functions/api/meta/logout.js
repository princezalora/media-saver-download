import { clearCookie, jsonResponse } from "../../_shared/meta.js";

export async function onRequest({ request }) {
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405, { Allow: "POST" });
  const origin = request.headers.get("Origin");
  if (origin && origin !== new URL(request.url).origin) return jsonResponse({ error: "Invalid request origin." }, 403);
  const headers = new Headers({
    Location: "/",
    "Cache-Control": "no-store",
    "Set-Cookie": clearCookie("meta_session")
  });
  return new Response(null, { status: 303, headers });
}
