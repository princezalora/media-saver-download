const encoder = new TextEncoder();
const decoder = new TextDecoder();

export class HttpError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function jsonResponse(value, status = 200, headers = {}) {
  return new Response(JSON.stringify(value), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...headers
    }
  });
}

export function errorResponse(error, status = 500) {
  const message = error instanceof Error ? error.message : "An unexpected error occurred.";
  return jsonResponse({ error: message }, error instanceof HttpError ? error.status : status);
}

export function getCookie(request, name) {
  const cookieHeader = request.headers.get("Cookie") || "";
  const entry = cookieHeader.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return entry ? entry.slice(name.length + 1) : null;
}

function base64UrlEncode(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(value) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - value.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function encryptionKey(env) {
  if (!env.META_SESSION_SECRET || env.META_SESSION_SECRET.length < 32) {
    throw new Error("Set META_SESSION_SECRET to a random value of at least 32 characters.");
  }
  const keyBytes = await crypto.subtle.digest("SHA-256", encoder.encode(env.META_SESSION_SECRET));
  return crypto.subtle.importKey("raw", keyBytes, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export async function seal(value, env) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await encryptionKey(env);
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    encoder.encode(JSON.stringify(value))
  ));
  const payload = new Uint8Array(iv.length + ciphertext.length);
  payload.set(iv);
  payload.set(ciphertext, iv.length);
  return base64UrlEncode(payload);
}

export async function unseal(value, env) {
  if (!value) return null;
  const payload = base64UrlDecode(value);
  if (payload.length <= 12) throw new Error("The saved authorization state is invalid.");
  const key = await encryptionKey(env);
  const plaintext = await crypto.subtle.decrypt({ name: "AES-GCM", iv: payload.slice(0, 12) }, key, payload.slice(12));
  return JSON.parse(decoder.decode(plaintext));
}

export function setCookie(name, value, maxAge) {
  return `${name}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;
}

export function clearCookie(name) {
  return `${name}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

export function metaConfig(env) {
  const required = ["META_APP_ID", "META_APP_SECRET", "META_REDIRECT_URI", "META_SESSION_SECRET"];
  const missing = required.filter((key) => !env[key]);
  if (missing.length) throw new Error(`Meta integration is not configured. Set: ${missing.join(", ")}.`);
  if (env.META_SESSION_SECRET.length < 32) {
    throw new Error("Set META_SESSION_SECRET to a random value of at least 32 characters.");
  }
  return {
    appId: env.META_APP_ID,
    appSecret: env.META_APP_SECRET,
    redirectUri: env.META_REDIRECT_URI,
    graphVersion: env.META_GRAPH_VERSION || "v27.0"
  };
}

export async function graphRequest(path, accessToken, params = {}, env) {
  const { graphVersion } = metaConfig(env);
  const url = new URL(`https://graph.facebook.com/${graphVersion}/${path.replace(/^\/+/, "")}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
  }
  const response = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  const data = await response.json();
  if (!response.ok || data.error) {
    throw new HttpError(data.error?.message || `Meta Graph API returned ${response.status}.`, 502);
  }
  return data;
}

export async function getSession(request, env) {
  const session = await unseal(getCookie(request, "meta_session"), env);
  if (!session || !session.accessToken || !session.userId || session.expiresAt <= Date.now()) return null;
  return session;
}

export function parseOwnedMediaUrl(value) {
  if (typeof value !== "string" || value.length > 2048) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password || (url.port && url.port !== "443")) return null;
    const host = url.hostname.toLowerCase();
    const instagram = host === "instagram.com" || host.endsWith(".instagram.com");
    const facebook = host === "facebook.com" || host.endsWith(".facebook.com") || host === "fb.watch";
    return instagram || facebook ? url : null;
  } catch {
    return null;
  }
}

export function mediaHostAllowed(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    return url.protocol === "https:" && (
      host.endsWith(".fbcdn.net") ||
      host.endsWith(".cdninstagram.com") ||
      host.endsWith(".fbsbx.com") ||
      host.endsWith(".instagram.com")
    );
  } catch {
    return false;
  }
}
