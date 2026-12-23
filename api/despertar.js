/* =========================================================================
   /api/despertar  --  evita que Supabase pause la base por falta de uso.

   En el plan gratuito, Supabase pausa los proyectos que pasan una semana sin
   actividad. Vercel llama a esta direccion una vez al dia (ver "schedules" en
   vercel.json) y se hace una consulta minima.

   Solo LEE con la clave publica, igual que cualquier visitante.
   ========================================================================= */

import { SUPABASE_URL, SUPABASE_KEY } from "./_seo.js";

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  // Sin cache: si se guardara la respuesta, la consulta no llegaria a la base.
  res.setHeader("Cache-Control", "no-store");
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/productos?select=id&limit=1`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error("Supabase respondio " + r.status);
    await r.json();
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true }));
  } catch (e) {
    // Queda en los registros de Vercel como error, para poder enterarse.
    console.error("despertar:", e.message);
    res.statusCode = 503;
    res.end(JSON.stringify({ ok: false }));
  }
}
