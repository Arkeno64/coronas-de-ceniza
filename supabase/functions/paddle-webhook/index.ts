// Valdmora: avisos de Paddle (v202, Emiliano 2026-12-21). Paddle llama a esta función cuando se paga algo.
// - transaction.completed: acredita los paquetes de créditos (price.custom_data.creditos × cantidad) y los pagos de Corona.
// - subscription.*: guarda el estado de la membresía Corona (activa, atrasada, cancelada) y hasta cuándo dura.
// Secretos (la "secret key" de cada destino en Paddle > Notifications):
//   PADDLE_WEBHOOK_SECRET_LIVE = cuenta real (vendors.paddle.com): acredita a cualquier jugador.
//   PADDLE_WEBHOOK_SECRET      = sandbox (pruebas): solo acredita a admins, porque en sandbox se paga con tarjetas de prueba.
// Desplegar sin verificación de JWT (Paddle no manda token de Supabase): verify_jwt = false.
// El id del jugador viaja en custom_data.user_id (lo pone el juego al abrir el checkout).
import { createClient } from "npm:@supabase/supabase-js@2";

const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json" } });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

// firma de Paddle: cabecera "Paddle-Signature: ts=...;h1=..." con h1 = HMAC-SHA256(secreto, ts + ":" + cuerpo)
async function signed(req: Request, body: string, secret: string) {
  const parts = Object.fromEntries((req.headers.get("Paddle-Signature") || "").split(";").map((p) => p.split("=") as [string, string]));
  const ts = parts.ts, h1s = (req.headers.get("Paddle-Signature") || "").split(";").filter((p) => p.startsWith("h1=")).map((p) => p.slice(3));
  if (!ts || !h1s.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 3600) return false; // aviso viejo o repetido de otra hora
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${ts}:${body}`)));
  return h1s.some((h) => h.length === mac.length && [...h].reduce((d, c, i) => d | (c.charCodeAt(0) ^ mac.charCodeAt(i)), 0) === 0);
}

const planOf = (cycle: any) => (cycle && cycle.interval === "year" ? "anio" : "mes");

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  const live = Deno.env.get("PADDLE_WEBHOOK_SECRET_LIVE"), sandbox = Deno.env.get("PADDLE_WEBHOOK_SECRET");
  if (!live && !sandbox) return json({ error: "falta_PADDLE_WEBHOOK_SECRET" }, 503);
  const body = await req.text();
  const isLive = !!live && (await signed(req, body, live));
  if (!isLive && !(sandbox && (await signed(req, body, sandbox)))) return json({ error: "firma" }, 401);
  const ev = JSON.parse(body), d = ev.data || {}, type: string = ev.event_type || "";
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  // aviso de sandbox: solo vale para admins (nadie puede sacar créditos gratis con tarjetas de prueba)
  const allowed = async (u: string | null) => {
    if (isLive || !u) return true;
    const { data: a } = await db.from("admins").select("user_id").eq("user_id", u).maybeSingle();
    return !!a;
  };
  try {
    if (type === "transaction.completed") {
      let user = d.custom_data && UUID.test(d.custom_data.user_id || "") ? d.custom_data.user_id : null;
      if (!user && d.subscription_id) { // renovación: la transacción puede venir sin custom_data, se busca por la suscripción
        const { data: s } = await db.from("subscriptions").select("user_id").eq("sub_id", d.subscription_id).maybeSingle();
        user = s?.user_id || null;
      }
      if (!user) return json({ ok: true, skip: "sin_usuario" }); // 200 para que Paddle no reintente un aviso que nunca podremos usar
      if (!(await allowed(user))) return json({ ok: true, skip: "sandbox_no_admin" });
      const out: unknown[] = [];
      for (const it of d.items || []) {
        const pr = it.price || {}, qty = Math.max(1, Number(it.quantity) || 1);
        if (pr.billing_cycle) { // Corona (el único precio recurrente)
          const r = await db.rpc("corona_payment", { p_user: user, p_plan: planOf(pr.billing_cycle), p_ref: `paddle:${d.id}`, p_ends_at: d.billing_period?.ends_at || null, p_sub_id: d.subscription_id || null });
          if (r.error) throw r.error; out.push(r.data);
        } else {
          const n = parseInt(pr.custom_data?.creditos, 10);
          if (!(n > 0)) continue;
          const r = await db.rpc("grant_credits", { p_user: user, p_amount: n * qty, p_ref: `paddle:${d.id}:${pr.id}` });
          if (r.error) throw r.error; out.push({ creditos: n * qty, saldo: r.data });
        }
      }
      return json({ ok: true, out });
    }
    if (type.startsWith("subscription.")) {
      const user = d.custom_data && UUID.test(d.custom_data.user_id || "") ? d.custom_data.user_id : null;
      if (!isLive) { // sandbox: solo suscripciones de admins (por usuario o por la suscripción ya guardada)
        let u = user;
        if (!u) { const { data: s } = await db.from("subscriptions").select("user_id").eq("sub_id", d.id).maybeSingle(); u = s?.user_id || null; }
        if (!u || !(await allowed(u))) return json({ ok: true, skip: "sandbox_no_admin" });
      }
      const cycle = d.billing_cycle || d.items?.[0]?.price?.billing_cycle;
      // cancelada: se termina ya (Paddle avisa "canceled" recién al final del período si se canceló a fin de mes)
      const ends = d.status === "canceled" ? (d.canceled_at || new Date().toISOString()) : (d.current_billing_period?.ends_at || null);
      const r = await db.rpc("corona_status", { p_user: user, p_sub_id: d.id, p_status: d.status, p_plan: cycle ? planOf(cycle) : null, p_ends_at: ends });
      if (r.error) throw r.error;
      return json({ ok: true });
    }
    return json({ ok: true, skip: type });
  } catch (e) {
    console.error(type, e);
    return json({ error: String((e as Error)?.message || e) }, 500); // Paddle reintenta
  }
});
