// Cloudflare Worker — backend seguro para o site Violet
// Configure os Secrets/Variables: GH_TOKEN, GH_OWNER, GH_REPO, GH_BRANCH (opcional).
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type"
};
const json = (data, status=200) => new Response(JSON.stringify(data), {
  status, headers: {...CORS, "Content-Type":"application/json"}
});
const VIDEO_EXT = /\.(mp4|webm|ogg|mov|m4v)$/i;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null,{headers:CORS});
    if (url.pathname === "/videos" && request.method === "GET") {
      try {
        const branch = env.GH_BRANCH || "main";
        const api = `https://api.github.com/repos/${env.GH_OWNER}/${env.GH_REPO}/contents/videos?ref=${branch}`;
        const r = await fetch(api,{headers:ghHeaders(env)});
        if (r.status === 404) return json({videos:[]});
        if (!r.ok) return json({error:"Falha ao consultar o repositório GitHub."},r.status);
        const files = await r.json();
        const videos = Array.isArray(files) ? files.filter(f=>VIDEO_EXT.test(f.name)).map(f=>({
          name:f.name, url:f.download_url
        })).reverse() : [];
        return json({videos});
      } catch { return json({error:"Erro ao carregar vídeos."},500); }
    }
    if (url.pathname === "/upload" && request.method === "POST") {
      try {
        const form = await request.formData();
        const file = form.get("video");
        const title = String(form.get("title") || "video");
        if (!(file instanceof File)) return json({error:"Arquivo não recebido."},400);
        if (file.size > 90*1024*1024) return json({error:"Limite de 90 MB por arquivo."},413);
        if (!file.type.startsWith("video/")) return json({error:"Envie um arquivo de vídeo."},415);
        const ext = (file.name.match(/\.[a-z0-9]+$/i)||[".mp4"])[0].toLowerCase();
        const safe = title.normalize("NFKD").replace(/[\u0300-\u036f]/g,"")
          .replace(/[^a-zA-Z0-9_-]+/g,"-").replace(/^-+|-+$/g,"").slice(0,65) || "video";
        const filename = `${Date.now()}-${safe}${ext}`;
        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = "";
        for(let i=0;i<bytes.length;i+=0x8000) binary += String.fromCharCode(...bytes.subarray(i,i+0x8000));
        const content = btoa(binary);
        const branch = env.GH_BRANCH || "main";
        const api = `https://api.github.com/repos/${env.GH_OWNER}/${env.GH_REPO}/contents/videos/${filename}`;
        const r = await fetch(api,{
          method:"PUT",headers:{...ghHeaders(env),"Content-Type":"application/json"},
          body:JSON.stringify({message:`Add video ${filename}`,content,branch})
        });
        const result = await r.json();
        if(!r.ok) return json({error:result.message || "O GitHub recusou o upload."},r.status);
        return json({ok:true,name:filename});
      } catch { return json({error:"Erro durante o upload."},500); }
    }
    return json({error:"Rota não encontrada."},404);
  }
};
function ghHeaders(env){
  return { "Authorization":`Bearer ${env.GH_TOKEN}`,
    "Accept":"application/vnd.github+json",
    "X-GitHub-Api-Version":"2022-11-28",
    "User-Agent":"Violet-Video-Site" };
}