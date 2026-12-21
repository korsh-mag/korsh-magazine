import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: cors });
}

function expiredOneYearAfter(value: string | null) {
  if (!value) return false;
  const published = new Date(value);
  if (Number.isNaN(published.getTime())) return false;
  published.setUTCFullYear(published.getUTCFullYear() + 1);
  return published.getTime() <= Date.now();
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return json({ error: "Server configuration is incomplete." }, 500);

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Sign in is required." }, 401);

  const userClient = createClient(url, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await userClient.auth.getUser();
  if (authError || !authData.user) return json({ error: "Your session is invalid. Please sign in again." }, 401);

  let payload: { magazineId?: string; action?: string };
  try { payload = await req.json(); } catch { return json({ error: "Invalid request body." }, 400); }
  const magazineId = String(payload.magazineId || "");
  const action = payload.action;
  if (!magazineId || !["read", "download"].includes(action || "")) {
    return json({ error: "A magazine and valid access action are required." }, 400);
  }

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: magazine, error: magazineError } = await admin
    .from("magazines")
    .select("id,title,status,pdf_path,published_at,expires_at")
    .eq("id", magazineId)
    .maybeSingle();
  if (magazineError) return json({ error: magazineError.message }, 500);
  if (!magazine || magazine.status !== "published" || !magazine.pdf_path || !magazine.published_at || new Date(magazine.published_at) > new Date()) {
    return json({ error: "This magazine edition is unavailable." }, 404);
  }

  if (action === "read" && (expiredOneYearAfter(magazine.published_at) || (magazine.expires_at && new Date(magazine.expires_at) <= new Date()))) {
    return json({ error: "Online reading has ended for this edition. Download the PDF instead." }, 403);
  }

  const filename = `${String(magazine.title || "KORSH-Magazine").replace(/[^a-z0-9-_]/gi, "_")}.pdf`;
  const { data: signed, error: signedError } = await admin.storage
    .from("magazines-private")
    .createSignedUrl(magazine.pdf_path, 90, action === "download" ? { download: filename } : {});
  if (signedError || !signed?.signedUrl) return json({ error: signedError?.message || "Unable to create a secure PDF link." }, 500);

  return json({ signedUrl: signed.signedUrl, filename, action });
});
