import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { connection } from "next/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "panel_session";
const DURACION_MS = 30 * 24 * 60 * 60 * 1000; // 30 días

function firmar(valor: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("Falta SESSION_SECRET");
  return createHmac("sha256", secret).update(valor).digest("base64url");
}

function iguales(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function passwordCorrecta(password: string) {
  const esperada = process.env.ADMIN_PASSWORD;
  if (!esperada) return false;
  // Comparamos hashes para no filtrar la longitud
  return iguales(firmar(password), firmar(esperada));
}

export async function iniciarSesion() {
  await connection();
  const expira = Date.now() + DURACION_MS;
  const valor = `${expira}.${firmar(String(expira))}`;
  (await cookies()).set(COOKIE, valor, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expira),
  });
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

export async function sesionValida() {
  const valor = (await cookies()).get(COOKIE)?.value;
  if (!valor) return false;
  const [expira, firma] = valor.split(".");
  if (!expira || !firma || !iguales(firma, firmar(expira))) return false;
  await connection();
  return Number(expira) > Date.now();
}

/** Llamar al principio de cada página y acción del panel */
export async function requerirSesion() {
  if (!(await sesionValida())) redirect("/panel/login");
}
