import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { SITE_URL } from "@/lib/site";

// Enlace personal a /dudas: lleva el id de la solicitud firmado, para rellenar nombre y email
// y saber de quién es la duda sin pedir datos otra vez.

function firma(id: number) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("Falta SESSION_SECRET");
  return createHmac("sha256", secret).update(`dudas:${id}`).digest("base64url").slice(0, 22);
}

export function tokenSolicitud(id: number) {
  return `${id}.${firma(id)}`;
}

/** Devuelve el id de la solicitud si el token es válido */
export function leerToken(token: string | undefined | null): number | null {
  if (!token) return null;
  const [idTexto, f] = token.split(".");
  const id = Number(idTexto);
  if (!Number.isInteger(id) || id <= 0 || !f) return null;
  const a = Buffer.from(f);
  const b = Buffer.from(firma(id));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

export function enlaceDudas(solicitudId?: number) {
  return solicitudId ? `${SITE_URL}/dudas?t=${tokenSolicitud(solicitudId)}` : `${SITE_URL}/dudas`;
}
