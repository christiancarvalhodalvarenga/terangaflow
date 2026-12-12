// Fonction « alerte » : envoie un e-mail à chaque nouvelle demande d'audit, rendez-vous ou message.
// Appelée par un déclencheur de la base (pg_net) avec { table, id }.
// Elle relit la ligne elle-même et ne l'envoie qu'une fois (colonne alerte_envoyee_at) :
// l'appeler de l'extérieur ne permet ni de lire des données ni d'envoyer un e-mail en double.
//
// Secrets à définir dans Supabase > Edge Functions > Secrets :
//   RESEND_API_KEY  (obligatoire) clé API Resend
//   ALERTE_EMAIL    (facultatif)  destinataire, par défaut l'adresse ci-dessous
//   ALERTE_FROM     (facultatif)  expéditeur, par défaut onboarding@resend.dev (avant vérification d'un domaine)
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const URL_DB = Deno.env.get("SUPABASE_URL")!;
const CLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const TABLES = ["demandes", "rendez_vous", "messages"] as const;
type Table = typeof TABLES[number];

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]!));
const db = (path: string, init: RequestInit = {}) =>
  fetch(`${URL_DB}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: CLE, Authorization: `Bearer ${CLE}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
const dakar = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "Africa/Dakar", dateStyle: "full", timeStyle: "short" }).format(new Date(iso));

function contenu(table: Table, r: Record<string, unknown>) {
  const tel = String(r.telephone ?? "").replace(/\D/g, "");
  const lignes: [string, unknown][] =
    table === "demandes"
      ? [
          ["Entreprise", r.entreprise], ["Secteur", r.secteur], ["Équipe", r.taille], ["Ville", r.ville],
          ["Site", r.site_web], ["À automatiser", (r.processus as string[] || []).join(", ")],
          ["Outils", (r.outils as string[] || []).join(", ")], ["Détail", r.besoin], ["Budget", r.budget],
          ["Démarrage", r.delai], ["Contact", [r.nom, r.fonction].filter(Boolean).join(" · ")],
          ["Téléphone", r.telephone], ["E-mail", r.email], ["Préférence", r.canal],
        ]
      : table === "rendez_vous"
      ? [
          ["Créneau", dakar(String(r.debut)) + " (heure de Dakar)"], ["Nom", r.nom], ["Entreprise", r.entreprise],
          ["Téléphone", r.telephone], ["E-mail", r.email], ["Mode", r.canal], ["Sujet", r.sujet],
        ]
      : [["Nom", r.nom], ["Entreprise", r.entreprise], ["E-mail", r.email], ["Message", r.message]];
  const sujet = table === "demandes"
    ? `Nouvelle demande d'audit : ${r.entreprise}`
    : table === "rendez_vous"
    ? `Nouveau rendez-vous : ${r.nom}, ${dakar(String(r.debut))}`
    : `Nouveau message de ${r.nom}${r.entreprise ? " (" + r.entreprise + ")" : ""}`;
  const repondre = r.email
    ? `<a href="mailto:${esc(r.email)}?subject=${encodeURIComponent("Re : votre message à TerangaFlow")}" style="background:#05231A;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700;margin-left:8px">Répondre par e-mail</a>`
    : "";
  const rows = lignes.filter(([, v]) => v).map(([k, v]) =>
    `<tr><td style="padding:8px 12px;background:#F5F8F6;font-weight:600;color:#0A1711;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px 12px;color:#4C6155;white-space:pre-wrap">${esc(v)}</td></tr>`).join("");
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px">
    <h2 style="color:#05231A;margin:0 0 6px">${esc(sujet)}</h2>
    <p style="color:#7D9187;margin:0 0 18px">Reçu le ${esc(dakar(String(r.created_at)))}</p>
    <table style="border-collapse:collapse;width:100%;border:1px solid #E2E9E4;font-size:14px">${rows}</table>
    ${tel || repondre ? `<p style="margin:22px 0">${tel ? `<a href="https://wa.me/${tel}" style="background:#00B86B;color:#04281B;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700">Répondre sur WhatsApp</a>` : ""}${repondre}</p>` : ""}
    ${table === "messages" ? `<p style="color:#4C6155;font-size:13px">Astuce : le bouton « Répondre » de votre messagerie écrit directement à ${esc(r.email)}.</p>` : ""}
    <p style="color:#7D9187;font-size:12px">Suivi du statut dans le tableau de bord TerangaFlow (admin.html).</p></div>`;
  const texte = [sujet, "", ...lignes.filter(([, v]) => v).map(([k, v]) => `${k} : ${v}`)].join("\n");
  return { sujet, html, texte, reply: r.email ? String(r.email) : undefined };
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Méthode non autorisée", { status: 405 });
  let corps: { table?: string; id?: string };
  try { corps = await req.json(); } catch { return new Response("JSON invalide", { status: 400 }); }
  const table = corps.table as Table;
  const id = String(corps.id ?? "");
  if (!TABLES.includes(table) || !/^[0-9a-f-]{36}$/i.test(id)) return new Response("Paramètres invalides", { status: 400 });

  // Réserve la ligne de façon atomique : une seule alerte par ligne, même si la fonction est appelée deux fois.
  const res = await db(`${table}?id=eq.${id}&alerte_envoyee_at=is.null`, {
    method: "PATCH", headers: { Prefer: "return=representation" },
    body: JSON.stringify({ alerte_envoyee_at: new Date().toISOString() }),
  });
  const lignes = res.ok ? await res.json() : [];
  if (!lignes.length) return new Response("Rien à envoyer", { status: 200 });
  const r = lignes[0];

  const cle = Deno.env.get("RESEND_API_KEY");
  const annuler = () => db(`${table}?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ alerte_envoyee_at: null }) });
  if (!cle) { await annuler(); console.error("RESEND_API_KEY manquant"); return new Response("Clé Resend manquante", { status: 500 }); }

  const m = contenu(table, r);
  const envoi = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("ALERTE_FROM") || "TerangaFlow <onboarding@resend.dev>",
      to: [Deno.env.get("ALERTE_EMAIL") || "terangaflow@gmail.com"],
      subject: m.sujet, html: m.html, text: m.texte, ...(m.reply ? { reply_to: m.reply } : {}),
    }),
  });
  if (!envoi.ok) {
    await annuler();
    console.error("Resend", envoi.status, await envoi.text());
    return new Response("Échec de l'envoi", { status: 502 });
  }
  return new Response("Alerte envoyée", { status: 200 });
});
