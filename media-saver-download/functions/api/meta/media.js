import {
  errorResponse,
  getSession,
  graphRequest,
  HttpError,
  jsonResponse,
  metaConfig,
  mediaHostAllowed,
  parseOwnedMediaUrl,
  seal
} from "../../_shared/meta.js";

function normalizePath(value) {
  return value.replace(/\/+$/, "") || "/";
}

function instagramShortcode(url) {
  const match = url.pathname.match(/^\/(?:p|reel|reels|tv)\/([^/]+)/i);
  return match ? match[1] : null;
}

function facebookVideoId(url) {
  const queryId = url.searchParams.get("v");
  if (queryId && /^\d+$/.test(queryId)) return queryId;
  const pathMatch = url.pathname.match(/\/(?:videos|reel|reels)\/(\d+)(?:\/|$)/i);
  return pathMatch ? pathMatch[1] : null;
}

async function signedOption(mediaUrl, mediaType, session, env) {
  if (!mediaUrl || !mediaHostAllowed(mediaUrl)) return null;
  const fileUrl = new URL(mediaUrl);
  const extensionMatch = fileUrl.pathname.match(/\.([a-z0-9]+)$/i);
  const format = (extensionMatch?.[1] || (mediaType === "VIDEO" ? "mp4" : "jpg")).toUpperCase();
  const filename = `savemedia-${crypto.randomUUID()}.${format.toLowerCase()}`;
  const token = await seal({
    sourceUrl: fileUrl.href,
    filename,
    format,
    userId: session.userId,
    expiresAt: Date.now() + 10 * 60 * 1000
  }, env);
  return {
    format,
    filename,
    downloadUrl: `/api/meta/download?token=${encodeURIComponent(token)}`
  };
}

async function resolveInstagram(url, session, pages, env) {
  const shortcode = instagramShortcode(url);
  if (!shortcode) throw new HttpError("Use an Instagram post, Reel, or video link. Stories are not supported by this account-media flow.", 400);
  let requests = 0;
  let searchLimitReached = false;

  for (const page of pages) {
    const instagramAccount = page.instagram_business_account;
    if (!instagramAccount?.id) continue;
    let cursor;

    for (let pageNumber = 0; pageNumber < 25 && requests < 25; pageNumber += 1) {
      requests += 1;
      const response = await graphRequest(`${instagramAccount.id}/media`, session.accessToken, {
        fields: "id,media_type,media_url,permalink,shortcode,children{id,media_type,media_url}",
        limit: 100,
        after: cursor
      }, env);
      const match = (response.data || []).find((media) =>
        media.shortcode === shortcode ||
        (media.permalink && normalizePath(new URL(media.permalink).pathname) === normalizePath(url.pathname))
      );

      if (match) {
        const children = match.media_type === "CAROUSEL_ALBUM" ? (match.children?.data || []) : [match];
        const options = [];
        for (const child of children) {
          const option = await signedOption(child.media_url, child.media_type, session, env);
          if (option) options.push(option);
        }
        if (options.length) return options;
        throw new HttpError("Meta did not provide a downloadable media URL for this post. The media owner’s settings or music rights may prevent downloads.", 403);
      }

      cursor = response.paging?.cursors?.after;
      if (!response.paging?.next || !cursor) break;
      if (requests === 25) searchLimitReached = true;
    }
    if (requests === 25) break;
  }

  if (searchLimitReached) {
    throw new HttpError("The Instagram post was not found before the 25-page lookup limit. Try a newer post or connect fewer accounts.", 404);
  }
  throw new HttpError("This Instagram link was not found in the connected professional accounts’ media.", 404);
}

async function resolveFacebook(url, session, pages, env) {
  const videoId = facebookVideoId(url);
  if (!videoId) throw new HttpError("This Facebook URL does not contain a supported video ID. Only videos owned by a connected Page can be downloaded.", 400);

  const pageIds = new Set(pages.map((page) => page.id));
  const video = await graphRequest(videoId, session.accessToken, {
    fields: "id,source,from{id},permalink_url"
  }, env);
  if (!video.from?.id || !pageIds.has(video.from.id)) {
    throw new HttpError("This video is not owned by a Facebook Page connected to your account.", 403);
  }
  const option = await signedOption(video.source, "VIDEO", session, env);
  if (!option) throw new HttpError("Meta did not provide a downloadable video URL for this post.", 403);
  return [option];
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405, { Allow: "POST" });
  try {
    metaConfig(env);
    const session = await getSession(request, env);
    if (!session) return jsonResponse({ error: "Connect your Meta account to resolve media you own." }, 401);

    let body;
    try {
      body = await request.json();
    } catch {
      return jsonResponse({ error: "Send a JSON body containing the media URL." }, 400);
    }
    const url = parseOwnedMediaUrl(body?.url);
    if (!url) return jsonResponse({ error: "Enter a valid Instagram or Facebook media URL." }, 400);

    const pageResponse = await graphRequest("me/accounts", session.accessToken, {
      fields: "id,name,instagram_business_account{id,username}",
      limit: 100
    }, env);
    const pages = pageResponse.data || [];
    if (!pages.length) return jsonResponse({ error: "No authorized Facebook Pages or linked Instagram professional accounts were found." }, 403);

    const platform = url.hostname.toLowerCase().includes("instagram.com") ? "Instagram" : "Facebook";
    const items = platform === "Instagram"
      ? await resolveInstagram(url, session, pages, env)
      : await resolveFacebook(url, session, pages, env);
    return jsonResponse({ platform, items });
  } catch (error) {
    return errorResponse(error);
  }
}
