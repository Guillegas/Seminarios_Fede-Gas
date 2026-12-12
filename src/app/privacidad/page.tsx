import type { Metadata } from "next";
import Link from "next/link";
import { TITULAR } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidad",
};

export default function Privacidad() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-16">
      <Link href="/" className="text-sm text-bone-dim underline underline-offset-4">
        ← Volver
      </Link>
      <h1 className="mt-8 font-display text-5xl">Política de privacidad</h1>
      <div className="mt-8 space-y-6 leading-relaxed text-bone-dim [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-bone">
        <h2>Responsable</h2>
        <p>
          {TITULAR.nombre} ({TITULAR.nombreComercial}) · NIF {TITULAR.nif} · {TITULAR.domicilio} · Contacto:{" "}
          <a href={`mailto:${TITULAR.email}`} className="underline underline-offset-4 hover:text-bone">
            {TITULAR.email}
          </a>
        </p>

        <h2>Qué datos recogemos</h2>
        <p>
          Los que nos facilitas en el formulario de solicitud: nombre, email, teléfono, ciudad, enlace a tu
          Instagram o portfolio, estilo y objetivos.
        </p>

        <h2>Para qué los usamos</h2>
        <p>
          Únicamente para valorar tu solicitud, contactarte y organizar el seminario. No los usamos para publicidad
          ni los cedemos a terceros, salvo a los proveedores técnicos necesarios para alojar la web (Vercel), guardar
          los datos (Neon) y enviar los emails (Resend). Algunos de estos proveedores pueden tratar datos fuera del
          Espacio Económico Europeo con las garantías que exige el RGPD (cláusulas contractuales tipo).
        </p>

        <h2>Base legal</h2>
        <p>Tu consentimiento, que das al enviar el formulario y que puedes retirar en cualquier momento.</p>

        <h2>Cuánto tiempo los guardamos</h2>
        <p>
          El tiempo necesario para gestionar tu solicitud y el seminario. Si no llegamos a realizarlo, los
          eliminamos en un plazo máximo de 12 meses.
        </p>

        <h2>Tus derechos</h2>
        <p>
          Puedes acceder, rectificar o suprimir tus datos, oponerte a su tratamiento o solicitar su portabilidad
          escribiendo a {TITULAR.email}. También puedes reclamar ante la Agencia Española de Protección de Datos
          (aepd.es).
        </p>
      </div>
    </main>
  );
}
