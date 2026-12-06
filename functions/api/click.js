import version from "../../docs/preview.json";

const installers = new Set(["mac-dmg", "mac-zip", "linux-x86_64", "linux-arm64"]);
const flags = new Set(["first", "repeat", "unknown"]);
const respond = status => new Response(null, {status, headers: {"Cache-Control": "no-store"}});

export async function onRequest({request, env}) {
  if (request.method !== "POST") return new Response(null, {status: 405, headers: {Allow: "POST"}});
  const url = new URL(request.url);
  const headers = request.headers;
  const site = headers.get("Sec-Fetch-Site");
  if (headers.get("Origin") !== url.origin || (site && site !== "same-origin")) return respond(403);
  if (headers.get("DNT") === "1" || headers.get("Sec-GPC") === "1" ||
      /bot\b|crawler|spider|headless|curl\/|wget\/|python-requests|playwright/i.test(headers.get("User-Agent") || "")) {
    return respond(204);
  }
  const action = headers.get("X-Download-Event");
  const first = headers.get("X-First-Click");
  const anyInstaller = headers.get("X-First-Installer");
  const installer = installers.has(action);
  if (headers.get("X-Preview") !== version.tag || !flags.has(first) ||
      !(installer || action === "preview-button" || action === "github-release") ||
      (installer ? !flags.has(anyInstaller) : anyInstaller !== null)) return respond(400);

  const scope = ["echpochmak.dev", "www.echpochmak.dev"].includes(url.hostname) ? "production" : "test";
  const day = new Date().toISOString().slice(0, 10);
  const stmt = env.CLICKS.prepare(`
    INSERT INTO download_clicks (scope, preview, day, action, clicks, first_browsers, unknown_clicks)
    VALUES (?, ?, ?, ?, 1, ?, ?)
    ON CONFLICT(scope, preview, day, action) DO UPDATE SET
      clicks = clicks + 1,
      first_browsers = first_browsers + excluded.first_browsers,
      unknown_clicks = unknown_clicks + excluded.unknown_clicks`);
  const counter = (name, flag) => stmt.bind(scope, version.tag, day, name,
    Number(flag === "first"), Number(flag === "unknown"));
  const writes = [counter(action, first)];
  if (installer) writes.push(counter("any-installer", anyInstaller));
  await env.CLICKS.batch(writes);
  return respond(204);
}
