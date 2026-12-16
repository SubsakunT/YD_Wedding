// Method 2: server-only constants. Never copy these into browser JavaScript.
// Use a private repository, and rotate the secret if it is ever exposed.
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbwiCVkfzqQ7lhDi5vCH1wr5KltvV77fFAIXPZ6ki5id8una0QFjKP1uo3ITFIsSHmlP/exec";
const WEDDING_API_SECRET = "7b747bbe-d069-4140-9b83-5e9230a119df0c317014-84da-41d7-a0d3-760f32fa7f0f";

const response = (body, status = 200, extra = {}) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra }
});

function fail(code, status) {
  return response({ success: false, code }, status);
}

export default {
  async fetch(request) {
    const method = request.method;
    if (!["GET", "POST"].includes(method)) {
      return response({ success: false, code: "METHOD_NOT_ALLOWED" }, 405, { Allow: "GET, POST" });
    }
    let action, data;
    const url = new URL(request.url);
    if (method === "GET") {
      action = url.searchParams.get("action") || "getConfig";
      if (!["health", "getConfig"].includes(action)) return fail("UNSUPPORTED_ACTION", 400);
    } else {
      // JSON only; reject cross-site browser submissions (not bot authentication).
      const site = request.headers.get("sec-fetch-site");
      if (site === "cross-site") return fail("FORBIDDEN", 403);
      if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type") || "")) {
        return fail("INVALID_CONTENT_TYPE", 415);
      }
      try {
        const raw = await request.text();
        if (raw.length > 12000) return fail("TOO_LARGE", 413);
        const input = JSON.parse(raw);
        if (!input || typeof input !== "object" || Array.isArray(input)) return fail("INVALID_DATA", 400);
        action = input.action;
        if (action !== "saveRSVP") return fail("UNSUPPORTED_ACTION", 400);
        data = input.data;
        if (!data || typeof data !== "object" || Array.isArray(data)) return fail("INVALID_DATA", 400);
        data = Object.fromEntries(["request_id", "guest_name", "phone", "attendance", "guest_count", "note", "website"]
          .map(key => [key, data[key]]));
      } catch {
        return fail("INVALID_DATA", 400);
      }
    }

    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(GAS_WEB_APP_URL) ||
        GAS_WEB_APP_URL.includes("REPLACE_") || !WEDDING_API_SECRET || WEDDING_API_SECRET.includes("REPLACE_")) {
      return fail("SERVER_NOT_CONFIGURED", 503);
    }

    try {
      const upstream = await fetch(GAS_WEB_APP_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action, data, secret: WEDDING_API_SECRET }),
        redirect: "follow",
        signal: AbortSignal.timeout(25000)
      });
      if (!upstream.ok) return fail("UPSTREAM_ERROR", 502);
      const result = await upstream.json();
      if (result?.success === true) {
        if (action === "saveRSVP") {
          const receipt = result.data;
          if (typeof receipt?.rsvp_id !== "string" || typeof data.request_id !== "string" || receipt.rsvp_id !== data.request_id.toLowerCase()) {
            return fail("UPSTREAM_ERROR", 502);
          }
          return response({ success: true, data: { rsvp_id: receipt.rsvp_id, duplicate: receipt.duplicate === true } });
        }
        return response(result);
      }
      const inputErrors = ["INVALID_DATA", "INVALID_NAME", "INVALID_PHONE", "INVALID_ATTENDANCE",
        "INVALID_COUNT", "INVALID_NOTE", "INVALID_REQUEST_ID", "SPAM"];
      if (inputErrors.includes(result?.code)) return fail(result.code, 400);
      if (result?.code === "BUSY") return fail("BUSY", 503);
      return fail("UPSTREAM_ERROR", 502);
    } catch {
      return fail("UPSTREAM_ERROR", 502);
    }
  }
};
