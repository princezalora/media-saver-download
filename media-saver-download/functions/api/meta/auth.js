import {
  clearCookie,
  errorResponse,
  getCookie,
  jsonResponse,
  metaConfig,
  parseOwnedMediaUrl,
  seal,
  setCookie,
  unseal
} from "../../_shared/meta.js";

const stateCookie = "meta_oauth_state";

function redirectWithCookies(location, cookies = []) {
  const headers = new Headers({ Location: location, "Cache-Control": "no-store" });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

function resultUrl(origin, mediaUrl, error) {
  const fragment = new URLSearchParams();
  if (mediaUrl) fragment.set("url", mediaUrl);
  if (error) fragment.set("error", error);
  return `${origin}/download.html#${fragment.toString()}`;
}

async function startLogin(request, env) {
  const config = metaConfig(env);
  const requestUrl = new URL(request.url);
  const mediaUrl = parseOwnedMediaUrl(requestUrl.searchParams.get("url"));
  if (!mediaUrl) return jsonResponse({ error: "Connect Meta from a valid Instagram or Facebook media link." }, 400);

  const state = crypto.randomUUID();
  const stateValue = await seal({ state, mediaUrl: mediaUrl.href, createdAt: Date.now() }, env);
  const loginUrl = new URL(`https://www.facebook.com/${config.graphVersion}/dialog/oauth`);
  loginUrl.searchParams.set("client_id", config.appId);
  loginUrl.searchParams.set("redirect_uri", config.redirectUri);
  loginUrl.searchParams.set("response_type", "code");
  loginUrl.searchParams.set("state", state);
  loginUrl.searchParams.set("scope", "pages_show_list,pages_read_engagement,pages_read_user_content,instagram_basic");

  return redirectWithCookies(loginUrl.href, [setCookie(stateCookie, stateValue, 600)]);
}

async function handleCallback(request, env) {
  const config = metaConfig(env);
  const requestUrl = new URL(request.url);
  const stateValue = await unseal(getCookie(request, stateCookie), env);
  const state = requestUrl.searchParams.get("state");
  if (!stateValue || !state || stateValue.state !== state || Date.now() - stateValue.createdAt > 600000) {
    return redirectWithCookies(resultUrl(requestUrl.origin, stateValue?.mediaUrl, "Meta sign-in expired. Please try again."), [clearCookie(stateCookie)]);
  }

  const providerError = requestUrl.searchParams.get("error");
  if (providerError) {
    return redirectWithCookies(resultUrl(requestUrl.origin, stateValue.mediaUrl, "Meta sign-in was cancelled or denied."), [clearCookie(stateCookie)]);
  }

  const code = requestUrl.searchParams.get("code");
  if (!code) return errorResponse(new Error("Meta did not return an authorization code."), 400);

  const tokenUrl = new URL(`https://graph.facebook.com/${config.graphVersion}/oauth/access_token`);
  tokenUrl.searchParams.set("client_id", config.appId);
  tokenUrl.searchParams.set("client_secret", config.appSecret);
  tokenUrl.searchParams.set("redirect_uri", config.redirectUri);
  tokenUrl.searchParams.set("code", code);
  const shortResponse = await fetch(tokenUrl);
  const shortToken = await shortResponse.json();
  if (!shortResponse.ok || !shortToken.access_token) {
    return errorResponse(new Error(shortToken.error?.message || `Meta token exchange returned ${shortResponse.status}.`), 502);
  }

  const longUrl = new URL(`https://graph.facebook.com/${config.graphVersion}/oauth/access_token`);
  longUrl.searchParams.set("grant_type", "fb_exchange_token");
  longUrl.searchParams.set("client_id", config.appId);
  longUrl.searchParams.set("client_secret", config.appSecret);
  longUrl.searchParams.set("fb_exchange_token", shortToken.access_token);
  const longResponse = await fetch(longUrl);
  const longToken = await longResponse.json();
  if (!longResponse.ok || !longToken.access_token) {
    return errorResponse(new Error(longToken.error?.message || `Meta long-lived token exchange returned ${longResponse.status}.`), 502);
  }

  const identityUrl = new URL(`https://graph.facebook.com/${config.graphVersion}/me`);
  identityUrl.searchParams.set("fields", "id");
  const identityResponse = await fetch(identityUrl, { headers: { Authorization: `Bearer ${longToken.access_token}` } });
  const identity = await identityResponse.json();
  if (!identityResponse.ok || !identity.id) {
    return errorResponse(new Error(identity.error?.message || `Meta account lookup returned ${identityResponse.status}.`), 502);
  }

  const expiresIn = Number(longToken.expires_in) || 5184000;
  const expiresAt = Date.now() + expiresIn * 1000;
  const session = await seal({ accessToken: longToken.access_token, userId: identity.id, expiresAt }, env);
  return redirectWithCookies(resultUrl(requestUrl.origin, stateValue.mediaUrl), [
    setCookie("meta_session", session, Math.min(expiresIn, 5184000)),
    clearCookie(stateCookie)
  ]);
}

export async function onRequest({ request, env }) {
  if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405, { Allow: "GET" });
  try {
    const requestUrl = new URL(request.url);
    return requestUrl.searchParams.has("code") || requestUrl.searchParams.has("error")
      ? await handleCallback(request, env)
      : await startLogin(request, env);
  } catch (error) {
    return errorResponse(error);
  }
}
