import {
  errorResponse,
  getSession,
  jsonResponse,
  mediaHostAllowed,
  unseal
} from "../../_shared/meta.js";

function safeFilename(value) {
  return value.replace(/[^a-z0-9._-]/gi, "_").slice(0, 180) || "media";
}

export async function onRequest({ request, env }) {
  if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405, { Allow: "GET" });
  try {
    const session = await getSession(request, env);
    const token = new URL(request.url).searchParams.get("token");
    const media = await unseal(token, env);
    if (!session || !media || media.userId !== session.userId || media.expiresAt <= Date.now()) {
      return jsonResponse({ error: "This download link expired. Resolve the media again." }, 401);
    }
    if (!mediaHostAllowed(media.sourceUrl)) return jsonResponse({ error: "The media source is not allowed." }, 400);

    const headers = new Headers();
    const range = request.headers.get("Range");
    if (range) headers.set("Range", range);
    const upstream = await fetch(media.sourceUrl, { headers });
    if (!upstream.ok && upstream.status !== 206) {
      return jsonResponse({ error: `The media server responded with ${upstream.status}.` }, 502);
    }
    if (!mediaHostAllowed(upstream.url)) return jsonResponse({ error: "The media server redirected to an unsupported host." }, 502);

    const responseHeaders = new Headers({
      "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename="${safeFilename(media.filename)}"`,
      "Content-Type": upstream.headers.get("Content-Type") || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    for (const name of ["Accept-Ranges", "Content-Length", "Content-Range"]) {
      const value = upstream.headers.get(name);
      if (value) responseHeaders.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers: responseHeaders });
  } catch (error) {
    return errorResponse(error);
  }
}
