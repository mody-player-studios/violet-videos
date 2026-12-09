// Cloudflare Worker para a biblioteca Violet.
// Publicar exige uma sessão válida do Violet Drive.
// Secret necessário: GH_TOKEN. O envio é público.
const SITE_ORIGIN = "https://mody-player-studios.github.io";
const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".ogg", ".mov", ".m4v"]);
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const SUPABASE_URL = "https://zbfubfxlmjjbdfgxlskn.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_kd0R-P1JlqVLmAg3JlRoiw_zILpoB7q";

function corsHeaders(request) {
  const headers = { "Vary": "Origin" };
  if (request.headers.get("Origin") === SITE_ORIGIN) {
    headers["Access-Control-Allow-Origin"] = SITE_ORIGIN;
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function json(request, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders(request), "Content-Type": "application/json; charset=utf-8" }
  });
}

function ghHeaders(env) {
  return {
    "Authorization": "Bearer " + env.GH_TOKEN,
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "Violet-Video-Site"
  };
}

async function verifyVioletSession(request) {
  const authorization = request.headers.get("Authorization") || "";
  if (!authorization.startsWith("Bearer ")) return false;
  try {
    const response = await fetch(SUPABASE_URL + "/auth/v1/user", {
      headers: { "apikey": SUPABASE_PUBLISHABLE_KEY, "Authorization": authorization }
    });
    if (!response.ok) return false;
    const user = await response.json();
    return typeof user.id === "string" && user.id.length > 0;
  } catch {
    return false;
  }
}

function bytesToBase64(bytes) {
  let result = "";
  const chunkSize = 0x6000;
  for (let start = 0; start < bytes.length; start += chunkSize) {
    result += btoa(String.fromCharCode(...bytes.subarray(start, start + chunkSize)));
  }
  return result;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");

    if (request.method === "OPTIONS") {
      if (origin !== SITE_ORIGIN) return new Response(null, { status: 403, headers: corsHeaders(request) });
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    if (url.pathname === "/videos" && request.method === "GET") {
      try {
        if (!env.GH_OWNER || !env.GH_REPO) return json(request, { error: "Repositório não configurado." }, 503);
        const branch = env.GH_BRANCH || "main";
        const api = "https://api.github.com/repos/" + env.GH_OWNER + "/" + env.GH_REPO + "/contents/videos?ref=" + encodeURIComponent(branch);
        const response = await fetch(api, { headers: ghHeaders(env) });
        if (response.status === 404) return json(request, { videos: [] });
        if (!response.ok) return json(request, { error: "Falha ao consultar o repositório GitHub." }, response.status);
        const files = await response.json();
        const videos = Array.isArray(files)
          ? files.filter(file => VIDEO_EXTENSIONS.has(file.name.slice(file.name.lastIndexOf(".")).toLowerCase()))
              .map(file => ({ name: file.name, url: file.download_url })).reverse()
          : [];
        return json(request, { videos });
      } catch {
        return json(request, { error: "Erro ao carregar vídeos." }, 500);
      }
    }

    if (url.pathname === "/upload" && request.method === "POST") {
      if (origin !== SITE_ORIGIN) return json(request, { error: "Origem não autorizada." }, 403);
      if (!env.GH_TOKEN || !env.GH_OWNER || !env.GH_REPO) return json(request, { error: "Envio ainda não configurado." }, 503);
      if (!(await verifyVioletSession(request))) return json(request, { error: "Entre na sua conta Violet para publicar." }, 401);
      try {
        const form = await request.formData();
        const file = form.get("video");
        const title = String(form.get("title") || "video");
        if (!(file instanceof File)) return json(request, { error: "Arquivo não recebido." }, 400);
        if (file.size > MAX_UPLOAD_BYTES) return json(request, { error: "Limite de 20 MB por arquivo." }, 413);
        const dot = file.name.lastIndexOf(".");
        const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : "";
        if (!file.type.startsWith("video/") || !VIDEO_EXTENSIONS.has(ext)) {
          return json(request, { error: "Envie MP4, WebM, OGG, MOV ou M4V." }, 415);
        }
        const safe = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 65) || "video";
        const filename = Date.now() + "-" + safe + ext;
        const bytes = new Uint8Array(await file.arrayBuffer());
        const branch = env.GH_BRANCH || "main";
        const api = "https://api.github.com/repos/" + env.GH_OWNER + "/" + env.GH_REPO + "/contents/videos/" + encodeURIComponent(filename);
        const response = await fetch(api, {
          method: "PUT",
          headers: { ...ghHeaders(env), "Content-Type": "application/json" },
          body: JSON.stringify({ message: "Add video " + filename, content: bytesToBase64(bytes), branch })
        });
        const result = await response.json();
        if (!response.ok) return json(request, { error: result.message || "O GitHub recusou o upload." }, response.status);
        return json(request, { ok: true, name: filename });
      } catch {
        return json(request, { error: "Erro durante o upload." }, 500);
      }
    }

    return json(request, { error: "Rota não encontrada." }, 404);
  }
};
