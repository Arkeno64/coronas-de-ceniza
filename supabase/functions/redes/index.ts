// Valdmora: publica en Instagram los videos de la cola (Emiliano 2026-12-25). La llama pg_cron cada 5 minutos.
// Secreto: IG_TOKEN (permiso de la cuenta @valdmoragame, API de Instagram con inicio de sesión unificado).
// ?a=subir&id=…   guarda el video de una fila; pide el permiso de un solo uso de esa fila (x-subida)
// ?a=publicar     avanza una fila un paso: lista -> creando -> publicando -> publicada
// ?a=datos        lee me gusta, comentarios y vistas
// ?a=estado       dice con qué cuenta está conectado
import { createClient } from "npm:@supabase/supabase-js@2";

const API = "https://graph.facebook.com/v27.0", CUENTA = "valdmoragame";
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cola = () => admin.from("redes_cola");
const ya = () => new Date().toISOString();
const must = <T>(r: { data: T; error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); return r.data; };

class IgError extends Error { constructor(m: string, public pasajero: boolean) { super(m); } }
// los errores de Meta pueden repetir la dirección pedida: el permiso va en la cabecera, nunca en la dirección
async function ig(path: string, tok: string, body?: Record<string, string>) {
  const r = await fetch(`${API}/${path}`, { method: body ? "POST" : "GET", headers: { Authorization: `Bearer ${tok}` }, body: body && new URLSearchParams(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new IgError(j.error?.message || `HTTP ${r.status}`, !!j.error?.is_transient || r.status >= 500);
  return j;
}
const permiso = () => Deno.env.get("IG_TOKEN") || "";
// el permiso puede abarcar más de una cuenta: solo se usa la del juego
async function cuenta(tok: string) {
  const r = await ig("me/assigned_instagram_accounts?fields=id,username", tok);
  const c = (r.data || []).find((x: { username: string }) => x.username === CUENTA);
  if (!c) throw new IgError(`el permiso no incluye @${CUENTA}`, false);
  return c.id as string;
}
// cambia el estado solo si nadie lo cambió antes: dos llamadas a la vez no publican dos veces
const tomar = async (id: string, de: string, a: Record<string, unknown>) =>
  !!must(await cola().update({ ...a, tocado: ya() }).eq("id", id).eq("estado", de).select("id"))?.length;

async function subir(req: Request, id: string) {
  const t = req.headers.get("x-subida") || "";
  if (!/^[0-9a-f-]{36}$/.test(id) || t.length < 32) return json({ error: "permiso" }, 403);
  const f = must(await cola().select("id, red, clip").eq("id", id).eq("subida", t).maybeSingle());
  if (!f) return json({ error: "permiso" }, 403);
  const v = new Uint8Array(await req.arrayBuffer());
  if (v.length < 1e4 || new TextDecoder().decode(v.slice(4, 8)) !== "ftyp") return json({ error: "no_es_mp4" }, 400);
  const path = `${f.id}.mp4`, s = admin.storage.from("redes");
  must(await s.upload(path, v, { contentType: "video/mp4", upsert: true }));
  const video_url = s.getPublicUrl(path).data.publicUrl;
  must(await cola().update({ video_url, subida: null, tocado: ya() }).eq("id", f.id).select("id"));
  return json({ ok: true, bytes: v.length, video_url });
}

async function publicar() {
  if (must(await admin.from("redes_ajustes").select("v").eq("k", "activo").maybeSingle())?.v !== "si") return { frenado: true };
  const tok = permiso(); if (!tok) return { error: "falta_IG_TOKEN" };
  const f = must(await cola().select("*").eq("red", "instagram").in("estado", ["creando", "lista"]).lte("cuando", ya()).not("video_url", "is", null).order("estado").order("cuando").limit(1))?.[0];
  if (!f) return { nada: true };
  try {
    if (f.estado === "lista") {
      if (!await tomar(f.id, "lista", { estado: "creando", contenedor: null, error: null })) return { ocupado: true };
      const c = await ig(`${await cuenta(tok)}/media`, tok, { media_type: "REELS", video_url: f.video_url, caption: f.texto, thumb_offset: String(f.portada_ms), share_to_feed: "true" });
      must(await cola().update({ contenedor: c.id }).eq("id", f.id).select("id"));
      return { id: f.id, estado: "creando" };
    }
    if (!f.contenedor) { // se cortó antes de guardar el contenedor: todavía no se publicó nada, se puede empezar de nuevo
      if (Date.now() - Date.parse(f.tocado) > 3e5) await tomar(f.id, "creando", { estado: "lista" });
      return { id: f.id, espera: true };
    }
    const c = await ig(`${f.contenedor}?fields=status_code,status`, tok);
    if (c.status_code === "IN_PROGRESS") return { id: f.id, espera: true };
    if (c.status_code !== "FINISHED") throw new IgError(c.status || c.status_code || "contenedor", false);
    const yo = await cuenta(tok);
    // si se corta acá queda en «publicando» y no se reintenta solo: mejor revisar que publicar dos veces
    if (!await tomar(f.id, "creando", { estado: "publicando" })) return { ocupado: true };
    f.estado = "publicando";
    const m = await ig(`${yo}/media_publish`, tok, { creation_id: f.contenedor });
    must(await cola().update({ estado: "publicada", media_id: m.id, tocado: ya() }).eq("id", f.id).select("id"));
    const l = await ig(`${m.id}?fields=permalink`, tok).catch(() => ({}));
    if (l.permalink) await cola().update({ link: l.permalink }).eq("id", f.id);
    return { id: f.id, estado: "publicada" };
  } catch (e) {
    const x = e as IgError, msg = String(x.message || e).slice(0, 400);
    // un fallo pasajero antes de publicar se reintenta en la próxima vuelta
    if (x.pasajero && f.estado !== "publicando") { await cola().update({ error: msg, ...(f.estado === "lista" ? { estado: "lista" } : {}) }).eq("id", f.id); return { id: f.id, reintenta: msg }; }
    await cola().update({ estado: f.estado === "publicando" ? "publicando" : "error", error: msg, tocado: ya() }).eq("id", f.id);
    return { id: f.id, error: msg };
  }
}

async function datos() {
  const tok = permiso(); if (!tok) return { error: "falta_IG_TOKEN" };
  let n = 0;
  for (const f of must(await cola().select("id, media_id, datos").eq("red", "instagram").not("media_id", "is", null).order("cuando", { ascending: false }).limit(20)) || []) {
    try {
      const m = await ig(`${f.media_id}?fields=like_count,comments_count`, tok);
      const v = await ig(`${f.media_id}/insights?metric=views,reach,shares,saved`, tok).catch(() => null);
      const d: Record<string, unknown> = { ...f.datos, me_gusta: m.like_count, comentarios: m.comments_count, leido: ya() };
      for (const q of v?.data || []) d[q.name] = q.values?.[0]?.value;
      await cola().update({ datos: d }).eq("id", f.id); n++;
    } catch { /* se lee mañana */ }
  }
  return { leidos: n };
}

Deno.serve(async (req) => {
  const q = new URL(req.url).searchParams, a = q.get("a");
  try {
    if (req.method !== "POST") return json({ error: "metodo" }, 405);
    if (a === "subir") return await subir(req, q.get("id") || "");
    const llave = must(await admin.from("redes_ajustes").select("v").eq("k", "llave").single())!.v;
    if (req.headers.get("x-redes") !== llave) return json({ error: "permiso" }, 403);
    if (a === "publicar") return json(await publicar());
    if (a === "datos") return json(await datos());
    if (a === "estado") {
      const tok = permiso(); if (!tok) return json({ error: "falta_IG_TOKEN" });
      try { return json({ cuenta: CUENTA, id: await cuenta(tok) }); } catch (e) { return json({ error: (e as Error).message }); }
    }
    return json({ error: "que" }, 400);
  } catch (e) {
    console.error("redes", a, (e as Error)?.message);
    return json({ error: "fallo" }, 500);
  }
});
