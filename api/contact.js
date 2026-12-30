/**
 * POST /api/contact — servidor del formulario de contacto (30-12-2026).
 *
 * Antes el formulario mandaba los datos desde el navegador directo al webhook
 * de GoHighLevel, así que no había dónde frenar a un robot. Ahora pasa por
 * aquí: se valida, se filtran robots (ver _antispam.js) y solo entonces se
 * reenvía a GoHighLevel. Al robot se le responde ok, como a un lead real,
 * para no darle pistas.
 *
 * La dirección del webhook sale de la variable GHL_WEBHOOK_URL de Vercel. Si
 * no existe, se usa la que ya tenía el formulario (que estuvo a la vista en
 * el sitio: para cerrar del todo la puerta, crear un webhook nuevo en GHL y
 * ponerlo en GHL_WEBHOOK_URL).
 */
import { esRobot, esNombreDeRelleno } from './_antispam.js';

const WEBHOOK_ANTERIOR =
  'https://services.leadconnectorhq.com/hooks/s3YxbcZjp8BD1NDGotxK/webhook-trigger/93765362-14b2-4ecb-b777-d2f9a1f78965';

const json = (cuerpo, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });

const texto = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export async function POST(request) {
  let datos;
  try {
    datos = await request.json();
  } catch {
    return json({ ok: false, error: 'json_invalido' }, 400);
  }

  const lead = {
    fullName: texto(datos.fullName, 120),
    email: texto(datos.email, 254),
    phone: texto(datos.phone, 40),
    message: texto(datos.message, 4000),
    consent: datos.consent === true,
    consentText: texto(datos.consentText, 2000),
    privacyPolicyPath: texto(datos.privacyPolicyPath, 200),
    termsPath: texto(datos.termsPath, 200),
    routingContext: datos.routingContext ?? null,
    source: 'boltwatts-contact-form',
    pageUrl: texto(datos.pageUrl, 500),
    submittedAt: new Date().toISOString(),
  };

  // Lo mismo que exige el formulario: nombre, correo, teléfono de 10 dígitos
  // y consentimiento.
  const valido =
    lead.fullName &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) &&
    lead.phone.replace(/\D/g, '').length === 10 &&
    lead.consent;
  if (!valido) return json({ ok: false, error: 'validacion' }, 400);

  const motivo = texto(datos.company, 200)
    ? 'campo trampa'
    : esNombreDeRelleno(lead.fullName)
      ? 'nombre de relleno'
      : (await esRobot(request))
        ? 'BotID'
        : null;
  if (motivo) {
    console.warn(`[contact] Descartado (${motivo})`);
    return json({ ok: true });
  }

  const webhook = (process.env.GHL_WEBHOOK_URL || WEBHOOK_ANTERIOR).trim();
  try {
    const respuesta = await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(10000),
    });
    if (!respuesta.ok) {
      console.error(`[contact] GoHighLevel respondió ${respuesta.status}`);
      return json({ ok: false, error: 'crm', status: respuesta.status }, 502);
    }
  } catch (error) {
    console.error('[contact] No se pudo enviar a GoHighLevel:', error);
    return json({ ok: false, error: 'crm' }, 502);
  }

  return json({ ok: true });
}
