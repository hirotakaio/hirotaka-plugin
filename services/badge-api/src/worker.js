const json = (data, status = 200, extraHeaders = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=30", ...extraHeaders }
  });

const corsHeaders = origin => ({
  "access-control-allow-origin": origin || "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "Content-Type",
  "vary": "Origin"
});

function validDiscordId(value) {
  return typeof value === "string" && /^\d{17,20}$/.test(value);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") || "*";
    const headers = corsHeaders(origin);

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "hirotaka-badge-api", database: "D1" }, 200, headers);
    }

    const match = url.pathname.match(/^\/v1\/users\/(\d{17,20})\/badges$/);
    if (match && request.method === "GET") {
      const ownerId = match[1];
      const { results = [] } = await env.DB.prepare(
        `SELECT id, owner_id AS ownerId, title, subtitle, description,
                icon_url AS iconUrl, rarity, rarity_color AS rarityColor,
                button_label AS buttonLabel, button_url AS buttonUrl,
                extra_json AS extraJson, created_at AS createdAt, updated_at AS updatedAt
         FROM badges WHERE owner_id = ? ORDER BY created_at ASC LIMIT 200`
      ).bind(ownerId).all();

      const badges = results.map(row => {
        let extra = {};
        try { extra = JSON.parse(row.extraJson || "{}"); } catch {}
        return { ...row, extra };
      });
      return json({ userId: ownerId, badges }, 200, headers);
    }

    return json({ error: "Not found" }, 404, headers);
  }
};
