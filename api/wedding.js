// Method 2: server-only constants. Never copy these into browser JavaScript.
// Use a private repository, and rotate the secret if it is ever exposed.
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzaP4ikva_P2OWNMk6Sw2xYoj2b-bSGe2X2T2_rgRvALkT-tVleJa1O2Bek_5kBGyB6/exec";
const WEDDING_API_SECRET = "bfa329aa-35c2-4cd2-b330-d62bc190af357216eded-3732-4a1f-a30a-1e51d2c0a8e8";


const MAX_SLIP_BYTES = 3 * 1024 * 1024;
const MAX_GIFT_BODY = 4_250_000;

const response = (body, status = 200, extra = {}) => Response.json(body, {
  status,
  headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra }
});

function fail(code, status) {
  return response({ success: false, code }, status);
}

function validSlipSignature(b, mime) {
  if (mime === "image/jpeg") return b.length >= 4 && b[0] === 255 && b[1] === 216 && b[2] === 255;
  if (mime === "image/png") return b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (mime === "image/webp") return b.length >= 12 && b.toString("ascii",0,4) === "RIFF" && b.toString("ascii",8,12) === "WEBP";
  return false;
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
        if (Buffer.byteLength(raw, "utf8") > MAX_GIFT_BODY) return fail("TOO_LARGE", 413);
        const input = JSON.parse(raw);
        if (!input || typeof input !== "object" || Array.isArray(input)) return fail("INVALID_DATA", 400);
        action = input.action;
        if (!["saveRSVP", "saveGift"].includes(action)) return fail("UNSUPPORTED_ACTION", 400);
        if (action === "saveRSVP" && Buffer.byteLength(raw, "utf8") > 12000) return fail("TOO_LARGE", 413);
        data = input.data;
        if (!data || typeof data !== "object" || Array.isArray(data)) return fail("INVALID_DATA", 400);
        const keys = action === "saveRSVP"
          ? ["request_id", "guest_name", "phone", "attendance", "guest_count", "note", "website"]
          : ["request_id", "guest_name", "phone", "amount", "transfer_date", "slip_mime", "slip_base64", "website"];
        data = Object.fromEntries(keys.map(key => [key, data[key]]));
        if (action === "saveGift") {
          const b64 = data.slip_base64;
          if (typeof b64 !== "string" || !b64 || b64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) return fail("INVALID_SLIP", 400);
          if (b64.length > Math.ceil(MAX_SLIP_BYTES / 3) * 4) return fail("TOO_LARGE", 413);
          const bytes = Buffer.from(b64, "base64");
          if (bytes.length > MAX_SLIP_BYTES) return fail("TOO_LARGE", 413);
          if (bytes.toString("base64") !== b64 || !validSlipSignature(bytes, data.slip_mime)) return fail("INVALID_SLIP", 400);
        }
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
        signal: AbortSignal.timeout(action === "saveGift" ? 50000 : 25000)
      });
      if (!upstream.ok) return fail("UPSTREAM_ERROR", 502);
      const result = await upstream.json();
      if (result?.success === true) {
        if (action === "saveRSVP" || action === "saveGift") {
          const key = action === "saveGift" ? "gift_id" : "rsvp_id";
          const receipt = result.data;
          if (typeof receipt?.[key] !== "string" || typeof data.request_id !== "string" || receipt[key] !== data.request_id.toLowerCase()) {
            return fail("UPSTREAM_ERROR", 502);
          }
          return response({ success: true, data: { [key]: receipt[key], duplicate: receipt.duplicate === true } });
        }
        return response(result);
      }
      const inputErrors = ["INVALID_DATA", "INVALID_NAME", "INVALID_PHONE", "INVALID_ATTENDANCE",
        "INVALID_COUNT", "INVALID_NOTE", "INVALID_REQUEST_ID", "SPAM",
        "INVALID_AMOUNT", "INVALID_DATE", "INVALID_SLIP", "REQUEST_ID_CONFLICT"];
      if (inputErrors.includes(result?.code)) return fail(result.code, 400);
      if (result?.code === "UNAUTHORIZED") return fail("UPSTREAM_UNAUTHORIZED", 502);
      if (result?.code === "TOO_LARGE") return fail("TOO_LARGE", 413);
      if (["BUSY", "GIFT_STORAGE_NOT_CONFIGURED", "GIFT_STORAGE_NOT_PRIVATE", "GIFT_SHEET_INVALID"].includes(result?.code)) return fail(result.code, 503);
      // Log only non-sensitive codes (never URL, body, secret or slip).
      console.warn("Wedding upstream failed:", typeof result?.code === "string" && /^[A-Z_]{1,40}$/.test(result.code) ? result.code : "UNKNOWN");
      return fail("UPSTREAM_ERROR", 502);
    } catch {
      return fail("UPSTREAM_ERROR", 502);
    }
  }
};
