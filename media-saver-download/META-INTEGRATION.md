# Meta media integration

The Instagram and Facebook flows use Cloudflare Pages Functions and Meta's official Graph API. They only resolve media available to the signed-in user's connected Instagram professional accounts or Facebook Pages. They do not scrape public posts, access private accounts, or bypass media download settings.

## Cloudflare Pages setup

Deploy this repository to Cloudflare Pages with the repository root as the build output directory and no build command. The `functions/` directory provides the `/api/meta/*` routes.

In the Pages project's production environment variables, configure:

| Variable | Type | Value |
| --- | --- | --- |
| `META_APP_ID` | Plain text | App ID from Meta for Developers |
| `META_APP_SECRET` | Secret | App secret from Meta for Developers |
| `META_REDIRECT_URI` | Plain text | `https://<your-site-host>/api/meta/auth` |
| `META_SESSION_SECRET` | Secret | A cryptographically random value of at least 32 characters |
| `META_GRAPH_VERSION` | Plain text, optional | Graph API version; defaults to `v27.0` |

Register the exact `META_REDIRECT_URI` in the Meta app's Valid OAuth Redirect URIs. Enable Facebook Login and the Instagram API with Facebook Login. Request review/approval for `pages_show_list`, `pages_read_engagement`, `pages_read_user_content`, and `instagram_basic` before allowing users outside the app's developer/test roles.

The Meta user must manage a Facebook Page linked to an Instagram professional account. OAuth tokens are encrypted in an HttpOnly, Secure, SameSite cookie using `META_SESSION_SECRET`; the app secret and access tokens are never sent to the browser. Rotate the session secret to invalidate existing sessions.

## Supported media

- Instagram: posts, Reels, and carousel items owned by a connected professional account, when Meta returns a `media_url`. Stories and media omitted by Meta because of settings or music/copyright restrictions are unavailable. The lookup searches up to 25 pages of 100 recent items.
- Facebook: videos with a numeric video ID that Meta confirms are owned by a Page connected to the signed-in account.
- Other platforms, Facebook photos, unsupported Facebook links, and alternate/transcoded formats are not provided by these official APIs. Direct media-file links continue to use the browser download flow.

To test locally without Meta credentials, run `npm test`. For end-to-end OAuth testing, use a Meta app in development mode and test accounts that manage the connected Page and professional Instagram account.
