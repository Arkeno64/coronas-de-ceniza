// Valdmora: aviso por mail cuando te toca en una partida por turnos (Emiliano 2026-12-20).
// El juego la llama después de cerrar un turno. Sale desde avisos@valdmora.com (SMTP de Hostinger).
// Secreto: SMTP_PASS (clave de avisos@valdmora.com). Cada (partida, turno, reino) se avisa una sola vez (tabla mail_sent).
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.16";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const FROM = "avisos@valdmora.com";
const esc = (s: string) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!, svc = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(url, svc, { auth: { persistSession: false } });
    const jwt = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
    const { data: who } = await admin.auth.getUser(jwt);
    if (!who?.user) return json({ error: "sin_cuenta" }, 401);
    const { game_id } = await req.json();
    const { data: g } = await admin.from("mp_games").select("id, code, turn, active, status, players, deadline, facs:state->factions").eq("id", game_id).maybeSingle();
    if (!g) return json({ error: "sin_partida" }, 404);
    const players = g.players || {};
    if (!Object.values(players).some((p: any) => p && p.uid === who.user.id)) return json({ error: "no_eres_jugador" }, 403);
    if (g.status !== "playing") return json({ sent: 0 });
    if (!Deno.env.get("SMTP_PASS")) return json({ error: "falta_SMTP_PASS" }, 503);
    // a quién le toca: el reino activo (turnos uno por uno) o todos (simultáneos), menos quien cerró el turno
    const facs = Object.keys(players).filter((f) => players[f] && players[f].uid && !players[f].left && players[f].uid !== who.user.id && (!g.facs || !g.facs[f] || g.facs[f].alive !== false) && (!g.active || g.active === f));
    let sent = 0;
    for (const f of facs) {
      const uid = players[f].uid;
      const { data: prof } = await admin.from("profiles").select("name, mail_off").eq("id", uid).maybeSingle();
      if (prof?.mail_off) continue;
      const ins = await admin.from("mail_sent").insert({ game_id: g.id, turn: g.turn, faction: f, user_id: uid }).select("game_id");
      if (ins.error || !ins.data?.length) continue; // ya avisado
      const { data: u } = await admin.auth.admin.getUserById(uid);
      const to = u?.user?.email; if (!to) continue;
      const left = g.deadline ? Math.max(0, Math.round((Date.parse(g.deadline) - Date.now()) / 36e5)) : null;
      const link = `https://valdmora.com/?turno=${encodeURIComponent(g.id)}`;
      const name = prof?.name || "";
      const subject = `Valdmora: te toca jugar (sala ${g.code}, turno ${g.turn + 1})`;
      const text = `${name ? name + ", t" : "T"}e toca en tu partida por turnos de Valdmora (sala ${g.code}, turno ${g.turn + 1}).${left != null ? ` Tienes unas ${left} h antes de que el turno se cierre solo.` : ""}\n\nJugar: ${link}\n\nPara dejar de recibir estos avisos, desactívalos en Configuración dentro del juego.`;
      const html = `<div style="font-family:Georgia,serif;background:#1d1610;color:#e8dcc4;padding:24px;border-radius:8px;max-width:520px"><h2 style="color:#d9a441;margin:0 0 12px">Te toca jugar</h2><p>${name ? esc(name) + ", t" : "T"}u partida por turnos de <b>Valdmora</b> te espera (sala <b>${esc(g.code)}</b>, turno ${g.turn + 1}).${left != null ? ` Tienes unas <b>${left} h</b> antes de que el turno se cierre solo.` : ""}</p><p style="margin:22px 0"><a href="${link}" style="background:#d9a441;color:#1d1610;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold">Jugar mi turno</a></p><p style="font-size:12px;color:#a8997e">Para dejar de recibir estos avisos, desactívalos en Configuración dentro del juego.</p></div>`;
      const tr = nodemailer.createTransport({ host: "smtp.hostinger.com", port: 465, secure: true, auth: { user: FROM, pass: Deno.env.get("SMTP_PASS")! } });
      await tr.sendMail({ from: `"Valdmora" <${FROM}>`, to, subject, text, html });
      sent++;
    }
    return json({ sent });
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
