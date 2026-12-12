// Thin proxy: the browser calls /api, the Worker forwards to the Apps Script web app.
// The Apps Script URL lives in the EXEC_URL secret (Cloudflare dashboard), never in the repo.
const MAX_BODY = 1024 * 1024;
const J = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const reply = (obj, status) => new Response(JSON.stringify(obj), { status, headers: J });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== "/api" && url.pathname !== "/api/") return env.ASSETS.fetch(request);

    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return reply({ ok: false, error: "forbidden_origin" }, 403);
    if (request.method !== "POST" && request.method !== "GET") return reply({ ok: false, error: "method_not_allowed" }, 405);
    if (!env.EXEC_URL) return reply({ ok: false, error: "proxy_not_configured" }, 503);

    let body;
    if (request.method === "POST") {
      body = await request.text();
      if (body.length > MAX_BODY) return reply({ ok: false, error: "too_large" }, 413);
    }
    try {
      const upstream = await fetch(env.EXEC_URL, {
        method: request.method,
        headers: request.method === "POST" ? { "Content-Type": "text/plain;charset=utf-8" } : {},
        body,
        redirect: "follow",
      });
      return new Response(await upstream.text(), { status: upstream.status, headers: J });
    } catch (e) {
      return reply({ ok: false, error: "upstream_unreachable" }, 502);
    }
  },
};
