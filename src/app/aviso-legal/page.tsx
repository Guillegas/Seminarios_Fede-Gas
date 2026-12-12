import type { Metadata } from "next";
import Link from "next/link";
import { SITE_URL, TITULAR } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso legal",
};

export default function AvisoLegal() {
  const dominio = SITE_URL.replace(/^https?:\/\//, "");
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-16">
      <Link href="/" className="text-sm text-bone-dim underline underline-offset-4">
        ← Volver
      </Link>
      <h1 className="mt-8 font-display text-5xl">Aviso legal</h1>
      <div className="mt-8 space-y-6 leading-relaxed text-bone-dim [&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-bone">
        <h2>Titular de la web</h2>
        <p>
          En cumplimiento de la Ley 34/2002 de Servicios de la Sociedad de la Información (LSSI), estos son los datos
          del titular de {dominio}:
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>Titular: {TITULAR.nombre}</li>
          <li>Nombre comercial: {TITULAR.nombreComercial}</li>
          <li>NIF: {TITULAR.nif}</li>
          <li>Domicilio: {TITULAR.domicilio}</li>
          <li>
            Email:{" "}
            <a href={`mailto:${TITULAR.email}`} className="underline underline-offset-4 hover:text-bone">
              {TITULAR.email}
            </a>
          </li>
        </ul>

        <h2>Objeto</h2>
        <p>
          Esta web informa sobre los seminarios de tatuaje a color impartidos por {TITULAR.nombreComercial} y permite
          solicitar plaza. Enviar una solicitud no supone la contratación del seminario: la plaza se confirma cuando{" "}
          {TITULAR.nombreComercial} acepta la solicitud y se abona la reserva en las condiciones que se indican en la
          confirmación.
        </p>

        <h2>Propiedad intelectual</h2>
        <p>
          Los textos, fotografías, vídeos, diseños y tatuajes que aparecen en esta web son obra de{" "}
          {TITULAR.nombreComercial} o se usan con autorización. No se permite reproducirlos, distribuirlos ni
          modificarlos sin permiso expreso. Las marcas de terceros que se mencionan pertenecen a sus respectivos
          titulares.
        </p>

        <h2>Responsabilidad</h2>
        <p>
          El titular procura que la información de la web sea correcta y esté actualizada, pero puede modificarla
          sin previo aviso. No se hace responsable del uso que se haga de la web ni del contenido de los sitios
          externos a los que enlaza.
        </p>

        <h2>Datos personales</h2>
        <p>
          El tratamiento de los datos que nos facilitas se explica en la{" "}
          <Link href="/privacidad" className="underline underline-offset-4 hover:text-bone">
            política de privacidad
          </Link>
          .
        </p>

        <h2>Legislación aplicable</h2>
        <p>Este aviso legal se rige por la legislación española.</p>
      </div>
    </main>
  );
}
