/**
 * Cloudflare Pages Functions: /api/state
 * 使用 KV 儲存一份共用 JSON 狀態（不同裝置/不同人打開都看到同一份）
 *
 * 需要在 Cloudflare Pages 專案綁定 KV：
 * - Binding 名稱：COUPON_KV
 */

const KEY = "state";

function corsHeaders(request) {
  const origin = request.headers.get("Origin") || "*";
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,PUT,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    // 避免共用快取造成讀到舊資料
    "Cache-Control": "no-store",
  };
}

function json(data, init = {}) {
  const headers = { "Content-Type": "application/json; charset=utf-8", ...(init.headers || {}) };
  return new Response(JSON.stringify(data), { ...init, headers });
}

export async function onRequest(context) {
  const { request, env } = context;

  if (!env.COUPON_KV) {
    return json(
      { ok: false, error: "Missing KV binding: COUPON_KV" },
      { status: 500, headers: corsHeaders(request) }
    );
  }

  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders(request) });
  }

  if (request.method === "GET") {
    const raw = await env.COUPON_KV.get(KEY);
    const data = raw ? safeJsonParse(raw) : null;
    return json({ ok: true, data }, { status: 200, headers: corsHeaders(request) });
  }

  if (request.method === "PUT") {
    let body;
    try {
      body = await request.json();
    } catch {
      return json(
        { ok: false, error: "Invalid JSON body" },
        { status: 400, headers: corsHeaders(request) }
      );
    }

    // 只存 data 欄位（前端會傳 { data: state }）
    const data = body && typeof body === "object" ? body.data : null;
    await env.COUPON_KV.put(KEY, JSON.stringify(data ?? null));
    return json({ ok: true }, { status: 200, headers: corsHeaders(request) });
  }

  return json(
    { ok: false, error: "Method not allowed" },
    { status: 405, headers: corsHeaders(request) }
  );
}

function safeJsonParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

