import Image from "next/image";
import Link from "next/link";
import { SolicitudWizard } from "@/components/solicitud-wizard";
import fede from "../../public/fede.jpg";
import t01 from "../../public/trabajos/trabajo-01.jpg";
import t02 from "../../public/trabajos/trabajo-02.jpg";
import t03 from "../../public/trabajos/trabajo-03.jpg";
import t04 from "../../public/trabajos/trabajo-04.jpg";
import t05 from "../../public/trabajos/trabajo-05.jpg";
import t06 from "../../public/trabajos/trabajo-06.jpg";
import t07 from "../../public/trabajos/trabajo-07.jpg";
import t08 from "../../public/trabajos/trabajo-08.jpg";

const ficha = [
  ["Formato", "2\u00a0días · grupos de\u00a05"],
  ["Fechas", "Fines de semana de abril"],
  ["Lugar", "Dos Hermanas, Sevilla"],
  ["Admisión", "Por solicitud y portfolio"],
];

const contenido = [
  {
    titulo: "Color",
    texto: "Saturación, mezclas y transiciones. Cómo meter el color para que cure bien y se mantenga con los años.",
  },
  {
    titulo: "Máquina y aguja",
    texto: "Configuración, voltajes, agrupaciones, ángulo y profundidad. Las decisiones que se notan en la piel.",
  },
  {
    titulo: "Diseño y lectura",
    texto: "Contraste, composición y adaptación a la anatomía para que la pieza se lea a distancia.",
  },
  {
    titulo: "Proceso",
    texto: "De la preparación a la última pasada: orden de trabajo, ritmo, manejo de la piel y acabados.",
  },
  {
    titulo: "Fotografía y set",
    texto:
      "Cómo montar el set, la luz y el encuadre para fotografiar tus piezas. Color fiel, sin brillos y con la presentación que tu trabajo merece.",
  },
];

const trabajos = [
  { src: t08, estilo: "Neotradicional", pieza: "Espalda" },
  { src: t06, estilo: "Oriental", pieza: "Espalda" },
  { src: t02, estilo: "Realismo", pieza: "Antebrazo" },
  { src: t03, estilo: "Neotradicional", pieza: "Brazo completo" },
  { src: t05, estilo: "Realismo", pieza: "Brazo" },
  { src: t04, estilo: "Realismo", pieza: "Brazo completo" },
  { src: t01, estilo: "Neotradicional", pieza: "Antebrazo" },
  { src: t07, estilo: "Realismo", pieza: "Muslo" },
];

export default function Home() {
  return (
    <main className="flex-1 overflow-x-hidden">
      {/* PORTADA */}
      <section className="relative">
        <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-5 sm:px-10">
          <span className="label text-bone">Fede Gas</span>
          <span className="label text-bone/80">Seminario privado</span>
        </header>

        <div className="sm:grid sm:min-h-[100svh] sm:grid-cols-2">
          <div className="relative aspect-[4/5] sm:order-2 sm:aspect-auto">
            <Image
              src={fede}
              alt="Fede Gas en su estudio"
              fill
              priority
              placeholder="blur"
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover object-[50%_30%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-ink/40 sm:bg-gradient-to-r sm:from-ink sm:via-transparent sm:to-transparent" />
          </div>

          <div className="relative -mt-40 px-5 pb-14 sm:order-1 sm:mt-0 sm:flex sm:flex-col sm:justify-end sm:px-10 sm:pb-16">
            <p className="label text-gold">Dos Hermanas · Sevilla</p>
            <h1 className="mt-4 font-display text-[3.3rem] leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              Técnica de color,
              <br />
              <em className="text-gold">de tatuador a tatuador.</em>
            </h1>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-bone/80">
              Un fin de semana de trabajo en el estudio de Fede Gas, preparado a partir de tu portfolio y de lo que
              necesitas mejorar.
            </p>

            <a
              href="#solicitar"
              className="group mt-8 flex h-14 items-center justify-between bg-gold px-5 text-[15px] font-medium text-ink transition-colors hover:bg-bone sm:w-80"
            >
              Solicitar plaza
              <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
            </a>
          </div>
        </div>
      </section>

      {/* FICHA */}
      <section className="border-y border-line bg-ink-2">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 sm:grid-cols-4">
          {ficha.map(([clave, valor], i) => (
            <div
              key={clave}
              className={`border-line px-5 py-5 sm:px-8 sm:py-7 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b sm:border-b-0" : ""} sm:border-r sm:last:border-r-0`}
            >
              <dt className="label">{clave}</dt>
              <dd className="mt-1.5 font-display text-xl leading-tight sm:text-2xl">{valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* EL SEMINARIO — sección clara */}
      <section className="bg-bone px-5 py-16 text-ink sm:px-10 sm:py-28">
        <div className="mx-auto max-w-4xl">
          <p className="label text-blood">El seminario</p>
          <p className="mt-6 font-display text-[2rem] leading-[1.15] sm:text-5xl">
            No es un curso con temario cerrado. Cada seminario se prepara para quien viene:{" "}
            <em className="text-blood">revisamos tu trabajo, hablamos contigo</em> y decidimos en qué merece la pena
            centrarse.
          </p>
          <div className="mt-10 grid gap-6 text-[17px] leading-relaxed text-ink/70 sm:grid-cols-2 sm:gap-10">
            <p>
              Se trabaja exclusivamente técnica de tatuaje. Sin marketing, sin redes, sin gestión de estudio: dos días
              dedicados al oficio, con la experiencia de Fede detrás de cada explicación.
            </p>
            <p>
              Está pensado para tatuadores que ya trabajan y quieren dar un paso más en el color. Se trabaja en
              grupos reducidos de cinco personas, formados por nivel, y cada grupo tiene asignado un fin de semana de
              abril.
            </p>
          </div>
        </div>
      </section>

      {/* CONTENIDO */}
      <section className="px-5 py-16 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <p className="label text-gold">Qué se trabaja</p>
          <h2 className="mt-4 font-display text-5xl leading-none sm:text-7xl">Contenido</h2>
          <ol className="mt-12 grid gap-px bg-line sm:grid-cols-2">
            {contenido.map((item, i) => (
              <li key={item.titulo} className="bg-ink py-8 sm:p-10 sm:last:odd:col-span-2">
                <span className="font-display text-6xl leading-none text-blood">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 font-display text-3xl">{item.titulo}</h3>
                <p className="mt-3 max-w-sm leading-relaxed text-bone-dim">{item.texto}</p>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm text-bone-dim">El peso de cada bloque se ajusta a cada alumno.</p>
        </div>
      </section>

      {/* FEDE + TRABAJOS */}
      <section className="bg-ink-2 px-5 py-16 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="sm:grid sm:grid-cols-[1fr_1.4fr] sm:gap-16">
            <div>
              <p className="label text-gold">Quién enseña</p>
              <h2 className="mt-4 font-display text-6xl leading-none sm:text-8xl">Fede Gas</h2>
            </div>
            <div className="mt-6 sm:mt-0 sm:pt-10">
              <div className="space-y-4 text-[19px] leading-relaxed text-bone/85">
                <p>
                  Tatuador dedicado al color, entre el realismo y el neotradicional. Piezas de gran formato,
                  saturación al límite y contrastes limpios, pensadas para leerse a distancia y envejecer bien.
                </p>
                <p className="text-bone-dim">
                  En el seminario comparte el método que hay detrás de ese trabajo: explicado paso a paso y aplicado a
                  lo que tú necesitas mejorar.
                </p>
              </div>
              <ul className="mt-6 flex flex-wrap gap-2">
                {["Realismo", "Neotradicional", "Color"].map((e) => (
                  <li key={e} className="border border-gold/40 px-3 py-1 font-mono text-xs uppercase tracking-wider text-gold">
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <a
            href="https://www.instagram.com/fede_gas_tattoo/"
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-14 flex h-14 items-center justify-between border border-gold/60 px-5 text-[15px] text-bone transition-colors hover:border-gold hover:bg-gold hover:text-ink sm:w-80"
          >
            <span>
              Ver más en Instagram <span className="text-gold group-hover:text-ink">@fede_gas_tattoo</span>
            </span>
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">↗</span>
          </a>

          <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-x-5">
            {trabajos.map((t, i) => (
              <figure key={i}>
                <div className="relative aspect-[3/4] overflow-hidden bg-ink-3">
                  <Image
                    src={t.src}
                    alt={`Tatuaje de Fede Gas: ${t.estilo.toLowerCase()}, ${t.pieza.toLowerCase()}`}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 640px) 25vw, 50vw"
                    className="object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
                <figcaption className="label mt-2">
                  Fig. {String(i + 1).padStart(2, "0")} — {t.estilo}
                  <span className="block text-bone-dim/60">{t.pieza}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* SOLICITUD */}
      <section id="solicitud" className="scroll-mt-4 px-5 py-16 sm:px-10 sm:py-28">
        <div className="mx-auto max-w-xl">
          <p className="label text-gold">Solicitud</p>
          <h2 className="mt-4 font-display text-5xl leading-none sm:text-7xl">Solicita tu plaza</h2>
          <p className="mt-6 text-[17px] leading-relaxed text-bone-dim">
            Son unas pocas preguntas, menos de dos minutos. Revisamos cada solicitud personalmente y te contactamos
            para concretar fechas y condiciones.
          </p>
          <a
            href="#solicitar"
            className="group mt-10 flex h-14 items-center justify-between bg-gold px-5 text-[15px] font-medium text-ink transition-colors hover:bg-bone sm:w-80"
          >
            Empezar solicitud
            <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
          </a>
          <SolicitudWizard />
        </div>
      </section>

      <footer className="border-t border-line px-5 py-8 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 sm:flex-row sm:justify-between">
          <span className="label">Fede Gas · Dos Hermanas, Sevilla</span>
          <Link href="/privacidad" className="label underline underline-offset-4 hover:text-bone">
            Privacidad
          </Link>
        </div>
      </footer>
    </main>
  );
}
