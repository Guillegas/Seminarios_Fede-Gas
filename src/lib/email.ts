import "server-only";
import { Resend } from "resend";
import { enlaceDudas } from "@/lib/enlace-personal";
import { generarPdf, generarPdfConfirmada } from "@/lib/pdf";
import { INSTAGRAM_URL, SEMINARIO, SITE_URL, euros } from "@/lib/site";

// Todos los emails salen de una dirección sin respuesta: las dudas se envían desde /dudas.
const REMITENTE = process.env.EMAIL_FROM ?? "Fede Gas Tattoo <no-reply@fedegastattoo.com>";
/** Opcional: email donde avisar de cada solicitud o duda nueva */
const AVISOS = process.env.AVISO_EMAIL;

let cliente: Resend | null = null;
function resend() {
  if (!process.env.RESEND_API_KEY) throw new Error("Falta RESEND_API_KEY");
  cliente ??= new Resend(process.env.RESEND_API_KEY);
  return cliente;
}

const esc = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const parrafos = (t: string) =>
  esc(t)
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px">${p.replace(/\n/g, "<br>")}</p>`)
    .join("");
const nombrePila = (n: string) => n.trim().split(/\s+/)[0];

/** Plantilla común: cabecera negra, cuerpo claro, botón a /dudas y aviso de sin respuesta */
function plantilla({ titulo, cuerpo, dudas }: { titulo: string; cuerpo: string; dudas: string }) {
  const web = SITE_URL.replace(/^https?:\/\//, "");
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#f4f4f5;font-family:Helvetica,Arial,sans-serif;color:#09090b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f5;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#09090b;padding:32px 28px">
<div style="font-size:11px;letter-spacing:2px;font-weight:bold;color:#ff5a1f">FEDE GAS · SEMINARIO DE TATUAJE</div>
<div style="font-size:26px;line-height:1.1;font-weight:900;color:#f4f4f5;margin-top:12px;text-transform:uppercase">${titulo}</div>
</td></tr>
<tr><td style="padding:28px;font-size:15px;line-height:1.6">${cuerpo}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 4px"><tr><td style="background:#ff5a1f;border-radius:999px">
<a href="${esc(dudas)}" style="display:inline-block;padding:13px 24px;color:#ffffff;font-weight:bold;text-decoration:none;font-size:15px">Escríbenos tus dudas</a>
</td></tr></table>
</td></tr>
<tr><td style="padding:20px 28px;border-top:1px solid #e4e4e7;font-size:12px;line-height:1.5;color:#71717a">
Este email se envía desde una dirección que no admite respuestas. Si tienes cualquier duda, escríbenos desde <a href="${esc(dudas)}" style="color:#09090b">${web}/dudas</a>.<br><br>
<a href="${SITE_URL}" style="color:#71717a">${web}</a> · <a href="${INSTAGRAM_URL}" style="color:#71717a">@fede_gas_tattoo</a> · Dos Hermanas, Sevilla
</td></tr>
</table></td></tr></table></body></html>`;
}

/** Versión en texto plano del HTML: los emails solo con HTML puntúan peor en los filtros de spam */
function textoPlano(html: string) {
  return html
    .replace(/<head[\s\S]*?<\/head>/i, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, "$2 ($1)")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|tr|div|table)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*/g, "\n\n")
    .trim();
}

async function enviar(datos: Parameters<Resend["emails"]["send"]>[0]) {
  if ("html" in datos && typeof datos.html === "string" && !("text" in datos && datos.text)) {
    datos = { ...datos, text: textoPlano(datos.html) } as typeof datos;
  }
  const { error } = await resend().emails.send(datos);
  if (error) throw new Error(`Resend: ${error.name} ${error.message}`);
}

type Confirmacion = {
  solicitudId: number;
  nombre: string;
  email: string;
  /** Fechas del fin de semana, p. ej. "sábado 3 y domingo 4 de abril de 2027" */
  fechas: string;
};

/** Email 1 · Plaza pre-reservada: llega a todos los que envían la solicitud, con su PDF personalizado */
export async function enviarConfirmacion({ solicitudId, nombre, email, fechas }: Confirmacion) {
  const dudas = enlaceDudas(solicitudId);
  const pdf = await generarPdf({ nombre, fechas, enlaceDudas: dudas });

  const cuerpo = `<p style="margin:0 0 14px">Hola, ${esc(nombrePila(nombre))}:</p>
<p style="margin:0 0 14px">Hemos recibido tu solicitud y te hemos guardado una plaza para el <strong>${esc(fechas)}</strong>.</p>
<p style="margin:0 0 14px">Fede está revisando tu trabajo para preparar el mejor seminario posible. <strong>En un máximo de 24 horas te escribiremos por WhatsApp</strong> para decirte si has entrado.</p>
<p style="margin:0 0 14px">Te adjuntamos un PDF con todos los detalles: horario, dinámica de los dos días, tarifa y qué tienes que traer.</p>`;

  await enviar({
    from: REMITENTE,
    to: email,
    subject: `Plaza pre-reservada · Seminario Fede Gas · ${fechas}`,
    html: plantilla({ titulo: "Plaza pre-reservada", cuerpo, dudas }),
    attachments: [{ filename: "Seminario-Fede-Gas.pdf", content: pdf }],
  });
}

/** Email 2 · Plaza confirmada: lo envía Fede desde el panel. Incluye cómo pagar la reserva. */
export async function enviarPlazaConfirmada(d: Confirmacion & { limiteReserva: string }) {
  const dudas = enlaceDudas(d.solicitudId);
  const pdf = await generarPdfConfirmada({ nombre: d.nombre, fechas: d.fechas, enlaceDudas: dudas, limiteReserva: d.limiteReserva });

  const fila = (k: string, v: string) =>
    `<tr><td style="padding:6px 12px 6px 0;font-size:11px;letter-spacing:1px;font-weight:bold;color:#71717a;text-transform:uppercase;white-space:nowrap">${k}</td><td style="padding:6px 0;font-weight:bold">${v}</td></tr>`;
  const cuerpo = `<p style="margin:0 0 14px">¡Enhorabuena, ${esc(nombrePila(d.nombre))}!</p>
<p style="margin:0 0 14px">Fede ha revisado tu trabajo y <strong>tienes plaza en el seminario del ${esc(d.fechas)}</strong>. Para asegurarla solo falta la reserva:</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;background:#f4f4f5;border-radius:10px;padding:10px 16px;margin:0 0 16px">
${fila("Reserva", euros(SEMINARIO.reserva) + " por Bizum")}
${fila("Número", SEMINARIO.bizum)}
${fila("Concepto", esc(SEMINARIO.conceptoBizum(d.nombre)))}
${fila("Antes del", esc(d.limiteReserva))}
</table>
<p style="margin:0 0 14px">Tu plaza queda guardada ${SEMINARIO.diasReserva} días: si en ese plazo no recibimos la reserva, se libera. Los ${euros(SEMINARIO.restoAlLlegar)} restantes se pagan en persona al llegar.</p>
<p style="margin:0 0 14px">En el PDF adjunto tienes todos los detalles: dirección, horario, dinámica de los dos días y qué tienes que traer.</p>`;

  await enviar({
    from: REMITENTE,
    to: d.email,
    subject: `Plaza confirmada · Seminario Fede Gas · ${d.fechas}`,
    html: plantilla({ titulo: "Plaza confirmada", cuerpo, dudas }),
    attachments: [{ filename: "Plaza-confirmada-Seminario-Fede-Gas.pdf", content: pdf }],
  });
}

/** Respuesta a una duda, escrita desde el panel */
export async function enviarRespuestaDuda(d: {
  nombre: string;
  email: string;
  mensaje: string;
  respuesta: string;
  solicitudId: number | null;
}) {
  const dudas = enlaceDudas(d.solicitudId ?? undefined);
  const cuerpo = `<p style="margin:0 0 14px">Hola, ${esc(nombrePila(d.nombre))}:</p>
${parrafos(d.respuesta)}
<div style="margin:22px 0;padding:14px 16px;background:#f4f4f5;border-radius:10px;font-size:13px;color:#52525b">
<div style="font-size:11px;letter-spacing:1.5px;font-weight:bold;margin-bottom:6px">TU MENSAJE</div>${parrafos(d.mensaje)}</div>
<p style="margin:0 0 14px">¿Te queda alguna duda más? Escríbenos de nuevo desde aquí:</p>`;
  await enviar({
    from: REMITENTE,
    to: d.email,
    subject: "Respuesta a tu duda · Seminario Fede Gas",
    html: plantilla({ titulo: "Respuesta a tu duda", cuerpo, dudas }),
  });
}

/** Aviso interno (solo si AVISO_EMAIL está definido) */
export async function avisarInterno(asunto: string, lineas: Record<string, string>, enlacePanel: string) {
  if (!AVISOS) return;
  const filas = Object.entries(lineas)
    .map(([k, v]) => `<p style="margin:0 0 10px"><strong>${esc(k)}:</strong><br>${esc(v).replace(/\n/g, "<br>")}</p>`)
    .join("");
  await enviar({
    from: REMITENTE,
    to: AVISOS,
    subject: asunto,
    html: `<div style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:1.5">${filas}<p><a href="${esc(enlacePanel)}">Abrir en el panel</a></p></div>`,
  });
}
