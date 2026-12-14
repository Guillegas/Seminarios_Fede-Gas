import Image from "next/image";
import Link from "next/link";
import { type CSSProperties, Suspense } from "react";
import { Contador, Revelar } from "@/components/animaciones";
import { CtaFija } from "@/components/cta-fija";
import { CtaFijaConPlazas, DisponibilidadFormulario, FechasPortada, PlazasBloque, PlazasPortada } from "@/components/plazas";
import { SolicitudWizard } from "@/components/solicitud-wizard";
import { VideoCabecera } from "@/components/video-cabecera";
import { type Edicion, edicionActual } from "@/lib/plazas";
import { DESCRIPCION, INSTAGRAM_URL, SITE_URL, TITULO, VIDEO_PRESENTACION } from "@/lib/site";
import fede from "../../public/fede.jpg";
import grupo from "../../public/seminario-anterior.jpg";
import t01 from "../../public/trabajos/trabajo-01.jpg";
import t02 from "../../public/trabajos/trabajo-02.jpg";
import t03 from "../../public/trabajos/trabajo-03.jpg";
import t04 from "../../public/trabajos/trabajo-04.jpg";
import t05 from "../../public/trabajos/trabajo-05.jpg";
import t06 from "../../public/trabajos/trabajo-06.jpg";
import t07 from "../../public/trabajos/trabajo-07.jpg";
import t08 from "../../public/trabajos/trabajo-08.jpg";

const ficha = (ed: Edicion) => [
  ["Formato", "2 días · grupos de 5"],
  ["Fecha", ed.texto],
  ["Lugar", "Dos Hermanas, Sevilla"],
  ["Admisión", "Por solicitud y portfolio"],
];

const contenido = [
  {
    titulo: "Color",
    texto: "Saturación, mezclas y transiciones para que el color cure bien y aguante con los años.",
  },
  {
    titulo: "Máquina y aguja",
    texto: "Voltajes, agrupaciones, ángulo y profundidad: las decisiones que se notan en la piel.",
  },
  {
    titulo: "Diseño y lectura",
    texto: "Contraste, composición y anatomía para que la pieza se lea a distancia.",
  },
  {
    titulo: "Proceso",
    texto: "Orden de trabajo, ritmo, manejo de la piel y acabados.",
  },
  {
    titulo: "Fotografía y set",
    texto: "Set, luz y encuadre para fotos con color fiel y sin brillos.",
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

const paraTi = [
  "Ya tatúas de forma profesional y tienes portfolio propio.",
  "Trabajas el color, o quieres hacerlo, en realismo o neotradicional.",
  "Quieres que alguien con experiencia mire tu trabajo y te diga qué cambiar.",
];

// Puntos de dolor: cada uno se resuelve en un bloque del contenido
const dolores = [
  { dolor: "El color no satura como quieres.", bloque: "Color" },
  { dolor: "Al curar pierde fuerza o queda a parches.", bloque: "Color" },
  { dolor: "Configuras la máquina a prueba y error.", bloque: "Máquina y aguja" },
  { dolor: "De lejos, la pieza no se lee.", bloque: "Diseño y lectura" },
  { dolor: "Las sesiones se te alargan y la piel sufre.", bloque: "Proceso" },
  { dolor: "Tus fotos no le hacen justicia a tu trabajo.", bloque: "Fotografía y set" },
];

const cifras = [
  { dato: "+20", texto: "años tatuando" },
  { dato: "+20", texto: "premios internacionales" },
  { dato: "Jurado", texto: "en convenciones de tatuaje" },
];

const claves = [
  { dato: "1:1", titulo: "Hecho sobre tu portfolio", texto: "Fede revisa tu trabajo antes y prepara el seminario para ti." },
  { dato: "5", titulo: "Alumnos por grupo", texto: "Grupos reducidos y de tu nivel. Atención directa." },
  { dato: "100%", titulo: "Técnica", texto: "Lo que solo se aprende con un tatuador experto al lado, no en un tutorial." },
];

const noParaTi = [
  "Todavía no tatúas o estás empezando.",
  "Buscas un curso online o un tutorial para ver desde casa.",
  "Prefieres un temario genérico igual para todos.",
];

const pasos = [
  {
    titulo: "Envías tu solicitud",
    texto: "Menos de dos minutos desde el móvil: tu nombre, tu portfolio y lo que quieres mejorar.",
  },
  {
    titulo: "Revisamos tu trabajo",
    texto: "Fede mira tu portfolio personalmente para conocer tu nivel y qué necesitas.",
  },
  {
    titulo: "Te contactamos",
    texto: "Te contamos las condiciones y te asignamos un fin de semana con un grupo de tu nivel.",
  },
  {
    titulo: "Dos días en el estudio",
    texto: "Un seminario preparado para ti, centrado en lo que de verdad te hace avanzar.",
  },
];

const faq = (ed: Edicion) => [
  {
    p: "¿Necesito experiencia previa para hacer el seminario?",
    r: "Sí. El seminario está pensado para tatuadores que ya trabajan y quieren mejorar su color. Valoramos el nivel de cada persona a partir de su Instagram o portfolio.",
  },
  {
    p: "¿Cuánto cuesta el seminario?",
    r: "El precio y las condiciones te los contamos personalmente cuando revisamos tu solicitud. Enviarla es gratis y no te compromete a nada.",
  },
  {
    p: "¿Cuándo es el seminario?",
    r: `De momento hay un único fin de semana abierto: el ${ed.texto}, con solo 5 plazas. Fede revisa cada solicitud y asigna las plazas para formar un grupo de nivel parecido. Si ese fin de semana se completa, te escribimos por WhatsApp en cuanto abramos nuevas fechas.`,
  },
  {
    p: "¿Dónde se hace?",
    r: "En el estudio de Fede Gas en Dos Hermanas, Sevilla. Es un seminario 100% presencial.",
  },
  {
    p: "¿Cuántas personas hay en cada grupo?",
    r: "Cinco como máximo, todas de un nivel parecido. Así Fede puede dedicar tiempo a cada alumno y revisar su trabajo.",
  },
  {
    p: "¿Qué estilos se trabajan?",
    r: "El seminario se centra en el color, desde el realismo y el neotradicional, que es el trabajo de Fede. Se tratan color, máquina y aguja, diseño y lectura, proceso, y fotografía y set.",
  },
  {
    p: "¿Hay un temario cerrado?",
    r: "No. Cada seminario se prepara a partir de los portfolios y de lo que cada alumno cuenta en su solicitud, y el peso de cada bloque se ajusta a lo que necesita.",
  },
  {
    p: "¿En qué se diferencia de un curso online?",
    r: "Nos centramos en el aspecto más técnico del tatuaje: lo que solo puedes conseguir con alguien con experiencia a tu lado, viendo cómo trabaja y corrigiéndote en directo, y no con un tutorial. Dos días de oficio, de tatuador a tatuador.",
  },
];

const jsonLd = (ed: Edicion, preguntas: ReturnType<typeof faq>) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#web`,
      url: SITE_URL,
      name: "Fede Gas · Seminario de tatuaje",
      inLanguage: "es-ES",
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#fede`,
      name: "Fede Gas",
      jobTitle: "Tatuador",
      description:
        "Tatuador especializado en color, entre el realismo y el neotradicional. Más de 20 años tatuando, más de 20 premios internacionales y jurado en convenciones de tatuaje.",
      award: "Más de 20 premios internacionales de tatuaje",
      image: `${SITE_URL}${fede.src}`,
      sameAs: [INSTAGRAM_URL],
      knowsAbout: ["Tatuaje a color", "Tatuaje realista", "Tatuaje neotradicional"],
      address: {
        "@type": "PostalAddress",
        addressLocality: "Dos Hermanas",
        addressRegion: "Sevilla",
        addressCountry: "ES",
      },
    },
    {
      "@type": "Course",
      "@id": `${SITE_URL}/#seminario`,
      name: TITULO,
      description: DESCRIPCION,
      url: SITE_URL,
      inLanguage: "es",
      educationalLevel: "Avanzado",
      provider: { "@id": `${SITE_URL}/#fede` },
      teaches: contenido.map((c) => c.titulo),
      audience: { "@type": "EducationalAudience", educationalRole: "Tatuadores profesionales" },
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "Onsite",
        courseWorkload: "P2D",
        startDate: ed.inicio,
        endDate: ed.fin,
        instructor: { "@id": `${SITE_URL}/#fede` },
        maximumAttendeeCapacity: 5,
        location: {
          "@type": "Place",
          name: "Estudio de Fede Gas",
          address: {
            "@type": "PostalAddress",
            addressLocality: "Dos Hermanas",
            addressRegion: "Sevilla",
            addressCountry: "ES",
          },
        },
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: preguntas.map((f) => ({
        "@type": "Question",
        name: f.p,
        acceptedAnswer: { "@type": "Answer", text: f.r },
      })),
    },
  ],
});

const retraso = (ms: number) => ({ "--retraso": `${ms}ms` }) as CSSProperties;

const cinta = ["Color", "Saturación", "Realismo", "Neotradicional", "Máquina y aguja", "Diseño y lectura", "Proceso", "Fotografía", "Solo 5 plazas"];

function BotonSolicitar({ id, texto = "Solicitar información", className = "" }: { id?: string; texto?: string; className?: string }) {
  return (
    <a
      id={id}
      href="#solicitar"
      className={`group brillo flex h-14 w-full items-center justify-between gap-4 rounded-full bg-gold pr-2 pl-6 text-[15px] font-semibold text-ink shadow-[0_12px_40px_-12px_rgba(255,90,31,0.8)] transition-transform active:scale-[0.98] sm:w-auto sm:min-w-80 ${className}`}
    >
      {texto}
      <span aria-hidden className="grid size-10 place-items-center rounded-full bg-ink text-gold transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </a>
  );
}

function Chip({ children, claro = false }: { children: React.ReactNode; claro?: boolean }) {
  return claro ? (
    <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-bone">
      {children}
    </span>
  ) : (
    <span className="chip-glass">{children}</span>
  );
}

function Garantias({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {["2 minutos", "Sin compromiso", "Sin pago"].map((g) => (
        <li key={g} className="rounded-full border border-white/10 px-3 py-1.5 text-[13px] text-bone-dim">
          <span className="text-gold">✓</span> {g}
        </li>
      ))}
    </ul>
  );
}

export default async function Home() {
  // Fechas del finde marcado como actual en el panel (cacheado; se regenera al cambiarlo)
  const ed = await edicionActual();
  const preguntas = faq(ed);
  return (
    <main className="flex-1 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(ed, preguntas)).replace(/</g, "\\u003c") }}
      />
      <Revelar />

      {/* ───────── PORTADA ───────── */}
      <section className="grano relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
        {/* Montaje de tatuajes de Fede en bucle: vertical en móvil y horizontal desde sm.
            La imagen de debajo hace de póster mientras carga el vídeo. */}
        <picture>
          <source media="(min-width: 640px)" srcSet="/cabecera/montaje-horizontal.jpg" />
          <img src="/cabecera/montaje-vertical.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover" />
        </picture>
        <VideoCabecera className="absolute inset-0 -z-10 size-full object-cover motion-reduce:hidden" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/70 to-ink/10 sm:bg-gradient-to-r sm:from-ink sm:via-ink/70 sm:to-transparent" />

        <header className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-10 sm:pt-8">
          <span className="flex items-center gap-3">
            <Image
              src={fede}
              alt="Fede Gas"
              width={44}
              height={44}
              priority
              className="size-11 rounded-full object-cover object-[50%_20%] ring-2 ring-white/20"
            />
            <span className="display text-base tracking-wide">Fede Gas</span>
          </span>
          <a href="#solicitar" className="chip-glass transition-colors hover:bg-white/20">
            Solicitar <span aria-hidden>→</span>
          </a>
        </header>

        <div className="relative z-10 mt-auto px-5 pt-24 pb-10 sm:max-w-4xl sm:px-10 sm:pb-16">
          <Suspense fallback={<span className="chip-glass">Seminario presencial · Sevilla</span>}>
            <PlazasPortada />
          </Suspense>

          <h1 className="display mt-5 text-[clamp(2.2rem,10vw,7rem)] [&>span]:whitespace-nowrap">
            <span className="sube" style={retraso(100)}>Seminario</span>
            <span className="sube" style={retraso(200)}>de tatuaje</span>
            <span className="sube text-gold" style={retraso(320)}>a color</span>
          </h1>

          <div className="sube" style={retraso(450)}>
            <Suspense fallback={null}>
              <FechasPortada />
            </Suspense>
          </div>

          <p className="sube mt-6 max-w-md text-[17px] leading-relaxed text-bone/80" style={retraso(600)}>
            <strong className="font-semibold text-bone">Técnica de color, de tatuador a tatuador.</strong> Un fin de
            semana en el estudio de Fede Gas, preparado a partir de tu portfolio.
          </p>

          <div className="sube mt-8" style={retraso(720)}>
            <BotonSolicitar id="cta-portada" />
            <ul className="mt-5 flex flex-wrap gap-2">
              {cifras.slice(0, 2).map((c) => (
                <li key={c.texto} className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-[13px]">
                  <strong className="font-semibold text-gold">{c.dato}</strong> {c.texto}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── CINTA ───────── */}
      <div aria-hidden className="relative z-20 -my-3 -rotate-2 overflow-hidden bg-gold py-3.5 text-ink shadow-2xl">
        <div className="marquee" style={{ "--marquee-duracion": "28s" } as CSSProperties}>
          {[0, 1].map((copia) => (
            <div key={copia} className="flex shrink-0">
              {cinta.map((t) => (
                <span key={t} className="display flex items-center gap-5 pr-5 text-lg sm:text-2xl">
                  {t} <span className="text-ink/40">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ───────── FICHA ───────── */}
      <section aria-label="Datos del seminario" className="px-5 pt-14 pb-24 sm:px-10">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-4">
          {ficha(ed).map(([clave, valor], i) => (
            <div key={clave} data-revelar style={retraso(i * 80)} className="rounded-2xl border border-line bg-ink-2 p-4 sm:p-6">
              <dt className="label">{clave}</dt>
              <dd className="mt-2 text-[17px] leading-snug font-semibold sm:text-xl">{valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ───────── PUNTOS DE DOLOR ───────── */}
      <section className="relative z-10 -mt-8 rounded-t-[2rem] bg-paper px-5 pt-16 pb-24 text-ink sm:rounded-t-[3rem] sm:px-10 sm:pt-24">
        <div className="mx-auto max-w-4xl">
          <div data-revelar>
            <Chip claro>¿Te suena?</Chip>
            <h2 className="display mt-5 text-[clamp(1.9rem,8.5vw,5.5rem)]">
              Tatúas bien,
              <br />
              pero algo <span className="text-blood">falla.</span>
            </h2>
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {dolores.map((d, i) => (
              <li
                key={d.dolor}
                data-revelar
                style={retraso(i * 70)}
                className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-[0_1px_0_rgba(0,0,0,0.04),0_10px_30px_-20px_rgba(0,0,0,0.3)] sm:p-5"
              >
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-blood/10 font-bold text-blood">
                  ✕
                </span>
                <span className="text-[17px] leading-snug font-semibold">{d.dolor}</span>
              </li>
            ))}
          </ul>
          <div data-revelar className="mt-6 flex items-center gap-4 rounded-2xl bg-ink p-5 text-bone sm:p-7">
            <p className="text-[17px] leading-snug sm:text-xl">
              En dos días trabajamos cada uno de estos puntos{" "}
              <strong className="font-semibold text-gold">sobre tu propio trabajo</strong>, no sobre un temario genérico.
            </p>
            <span aria-hidden className="display hidden text-5xl text-gold sm:block">→</span>
          </div>
        </div>
      </section>

      {/* ───────── EL SEMINARIO ───────── */}
      <section className="relative z-20 -mt-8 rounded-t-[2rem] bg-ink px-5 pt-16 pb-24 sm:rounded-t-[3rem] sm:px-10 sm:pt-24">
        <div className="mx-auto max-w-6xl">
          <div data-revelar>
            <Chip>El seminario</Chip>
            <h2 className="display mt-5 text-[clamp(1.9rem,8.5vw,5.5rem)]">
              Así se <span className="text-gold">trabaja</span>
            </h2>
          </div>

          <ul className="mt-10 grid gap-3 sm:grid-cols-3">
            {claves.map((c, i) => (
              <li
                key={c.titulo}
                data-revelar
                style={retraso(i * 100)}
                className="flex items-center gap-5 rounded-3xl border border-line bg-ink-2 p-5 sm:block sm:p-8"
              >
                <span className="display w-28 shrink-0 text-4xl text-gold sm:w-auto sm:text-7xl">
                  {c.dato === "5" ? <Contador hasta={5} /> : c.dato === "100%" ? <><Contador hasta={100} />%</> : c.dato}
                </span>
                <div className="sm:mt-6">
                  <h3 className="text-lg font-semibold">{c.titulo}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-bone-dim">{c.texto}</p>
                </div>
              </li>
            ))}
          </ul>

          <h3 data-revelar className="label mt-16 text-gold">Qué se trabaja</h3>
          <ol className="mt-4 border-b border-line">
            {contenido.map((item, i) => (
              <li
                key={item.titulo}
                data-revelar
                style={retraso(i * 60)}
                className="group flex items-start gap-5 border-t border-line py-6 transition-colors sm:items-center sm:gap-10 sm:py-8"
              >
                <span className="display outline-text w-20 shrink-0 text-5xl text-gold transition-colors group-hover:text-gold sm:w-28 sm:text-8xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="sm:flex sm:flex-1 sm:items-center sm:justify-between sm:gap-10">
                  <h4 className="display text-xl sm:text-4xl">{item.titulo}</h4>
                  <p className="mt-2 max-w-sm leading-relaxed text-bone-dim sm:mt-0">{item.texto}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-bone-dim">El peso de cada bloque se ajusta a cada alumno.</p>
        </div>
      </section>

      {/* ───────── FEDE + TRABAJOS ───────── */}
      <section className="bg-ink pb-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-10">
          <div data-revelar>
            <Chip>Quién enseña</Chip>
            <h2 className="display mt-5 text-[clamp(3.2rem,15vw,11rem)]">
              Fede <span className="text-gold">Gas</span>
            </h2>
            <p className="mt-6 max-w-2xl text-[19px] leading-relaxed text-bone/85">
              Tatuador dedicado al color, entre el realismo y el neotradicional. Piezas de gran formato, saturación al
              límite y contrastes limpios. En el seminario comparte el método que hay detrás, aplicado a lo que tú
              necesitas mejorar.
            </p>
          </div>

          <dl className="mt-10 grid gap-3 sm:grid-cols-3">
            {cifras.map((c, i) => (
              <div key={c.texto} data-revelar style={retraso(i * 100)} className="rounded-3xl border border-line bg-ink-2 p-5 sm:p-8">
                <dt className="sr-only">{c.texto}</dt>
                <dd className="flex items-center gap-4 sm:block">
                  <span className="display block shrink-0 text-[clamp(1.6rem,8vw,2.25rem)] text-gold sm:text-6xl">
                    {c.dato === "+20" ? <Contador hasta={20} prefijo="+" /> : c.dato}
                  </span>
                  <span className="block min-w-0 text-[15px] leading-snug text-bone/85 sm:mt-3 sm:text-base">{c.texto}</span>
                </dd>
              </div>
            ))}
          </dl>

          <figure data-revelar className="relative mt-3 overflow-hidden rounded-3xl">
            <div className="relative aspect-[9/5]">
              <Image
                src={grupo}
                alt="Fede Gas con los alumnos de un seminario anterior de tatuaje, con sus diplomas"
                fill
                placeholder="blur"
                sizes="(min-width: 1152px) 1152px, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-ink/90 to-transparent p-4 pt-16 sm:p-8">
              <span className="text-[15px] leading-snug font-semibold sm:text-2xl">
                Ellos ya han pasado por <span className="text-gold">un seminario de Fede.</span>
              </span>
              <span className="hidden shrink-0 sm:block"><span className="chip-glass">Seminario anterior</span></span>
            </figcaption>
          </figure>

          {VIDEO_PRESENTACION && (
            <video
              src={VIDEO_PRESENTACION.src}
              poster={VIDEO_PRESENTACION.poster}
              controls
              playsInline
              preload="none"
              className="mt-3 aspect-[9/16] w-full rounded-3xl bg-ink-3 object-cover sm:max-w-sm"
            />
          )}

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-12 flex h-14 items-center justify-between rounded-full border border-white/20 pr-2 pl-6 text-[15px] transition-colors hover:border-gold sm:w-96"
          >
            <span>
              Ver en Instagram <span className="text-gold">@fede_gas_tattoo</span>
            </span>
            <span aria-hidden className="grid size-10 place-items-center rounded-full bg-white/10 transition-transform group-hover:rotate-45">
              ↗
            </span>
          </a>
        </div>

        {/* Galería en bucle */}
        <div className="marquee-pausa mt-6 overflow-hidden">
          <div className="marquee gap-3 pl-3" style={{ "--marquee-duracion": "45s" } as CSSProperties}>
            {[0, 1].map((copia) => (
              <div key={copia} className="flex shrink-0 gap-3" aria-hidden={copia === 1}>
                {trabajos.map((t, i) => (
                  <figure key={i} className="relative w-56 shrink-0 overflow-hidden rounded-2xl sm:w-72">
                    <div className="relative aspect-[3/4] bg-ink-3">
                      <Image
                        src={t.src}
                        alt={copia === 0 ? `Tatuaje a color de Fede Gas: ${t.estilo.toLowerCase()} en ${t.pieza.toLowerCase()}` : ""}
                        fill
                        placeholder="blur"
                        sizes="(min-width: 640px) 288px, 224px"
                        className="object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                    <figcaption className="chip-glass absolute bottom-3 left-3">
                      {t.estilo} · {t.pieza}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div data-revelar className="mx-auto mt-14 max-w-6xl px-5 sm:px-10">
          <p className="display max-w-xl text-[clamp(1.6rem,7vw,3.5rem)]">
            Aprende este color <span className="text-gold">de quien lo hace.</span>
          </p>
          <BotonSolicitar className="mt-6" />
        </div>
      </section>

      {/* ───────── PARA QUIÉN ES ───────── */}
      <section className="relative z-10 rounded-t-[2rem] bg-paper px-5 pt-16 pb-24 text-ink sm:rounded-t-[3rem] sm:px-10 sm:pt-24">
        <div className="mx-auto max-w-5xl">
          <div data-revelar>
            <Chip claro>Para quién es</Chip>
            <h2 className="display mt-5 text-[clamp(1.9rem,8.5vw,5.5rem)]">
              ¿Es para <span className="text-blood">ti?</span>
            </h2>
          </div>
          <div className="mt-10 grid gap-3 sm:grid-cols-[1.3fr_1fr]">
            <div data-revelar className="rounded-3xl bg-white p-5 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.3)] sm:p-8">
              <h3 className="label text-ink/60">Sí, si…</h3>
              <ul className="mt-4 space-y-4">
                {paraTi.map((t) => (
                  <li key={t} className="flex gap-3 text-[17px] leading-snug font-medium">
                    <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-gold text-sm font-bold text-ink">✓</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div data-revelar style={retraso(120)} className="rounded-3xl border border-ink/10 p-5 sm:p-8">
              <h3 className="label text-ink/60">No, si…</h3>
              <ul className="mt-4 space-y-4">
                {noParaTi.map((t) => (
                  <li key={t} className="flex gap-3 text-[17px] leading-snug text-ink/55">
                    <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-ink/10 text-sm">✕</span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── CÓMO FUNCIONA ───────── */}
      <section className="relative z-20 -mt-8 rounded-t-[2rem] bg-ink px-5 pt-16 pb-24 sm:rounded-t-[3rem] sm:px-10 sm:pt-24">
        <div className="mx-auto max-w-6xl">
          <div data-revelar>
            <Chip>Cómo funciona</Chip>
            <h2 className="display mt-5 text-[clamp(1.9rem,8.5vw,5.5rem)]">
              De la solicitud <span className="text-gold">al estudio</span>
            </h2>
          </div>
          <ol className="relative mt-12 grid gap-8 sm:grid-cols-4 sm:gap-6">
            <span aria-hidden className="absolute top-2 bottom-2 left-[19px] w-px bg-gradient-to-b from-gold to-line sm:hidden" />
            {pasos.map((paso, i) => (
              <li key={paso.titulo} data-revelar style={retraso(i * 120)} className="relative flex gap-5 sm:block">
                <span className="relative grid size-10 shrink-0 place-items-center rounded-full bg-gold font-bold text-ink shadow-[0_0_0_6px_var(--color-ink)]">
                  {i + 1}
                </span>
                <div className="sm:mt-6">
                  <h3 className="text-lg font-semibold">{paso.titulo}</h3>
                  <p className="mt-1.5 leading-relaxed text-bone-dim">{paso.texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── PREGUNTAS FRECUENTES ───────── */}
      <section className="bg-ink px-5 pb-24 sm:px-10">
        <div className="mx-auto max-w-3xl">
          <div data-revelar>
            <Chip>Dudas</Chip>
            <h2 className="display mt-5 text-[clamp(1.9rem,8.5vw,5.5rem)]">
              Preguntas <span className="text-gold">frecuentes</span>
            </h2>
          </div>
          <div className="mt-10 space-y-2">
            {preguntas.map((f) => (
              <details key={f.p} className="faq group rounded-2xl border border-line bg-ink-2 px-5 transition-colors open:border-gold/40">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] leading-snug [&::-webkit-details-marker]:hidden">
                  <h3 className="font-semibold">{f.p}</h3>
                  <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-gold transition-transform duration-300 group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="pb-5 leading-relaxed text-bone-dim">{f.r}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── SOLICITUD ───────── */}
      <section
        id="solicitud"
        className="grano relative isolate scroll-mt-4 overflow-hidden px-5 pt-20 pb-24 sm:px-10 sm:pt-28"
      >
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(255,90,31,0.35),transparent_70%)]" />
        <div className="mx-auto max-w-xl">
          <div data-revelar>
            <Chip>
              <span className="live-dot" /> Solicitud
            </Chip>
            <h2 className="display mt-5 text-[clamp(2rem,9vw,5.5rem)]">
              Solicita <span className="text-gold">información</span>
            </h2>
            <p className="mt-6 text-[17px] leading-relaxed text-bone-dim">
              Son unas pocas preguntas. Revisamos cada solicitud personalmente y te contactamos para confirmar tu plaza
              y contarte las condiciones.
            </p>
          </div>
          <Suspense fallback={null}>
            <PlazasBloque />
          </Suspense>
          <div className="mt-8">
            <BotonSolicitar />
            <Garantias className="mt-4" />
          </div>
          <SolicitudWizard />
          <Suspense fallback={null}>
            <DisponibilidadFormulario />
          </Suspense>
        </div>
      </section>

      <footer className="border-t border-line px-5 pt-8 pb-28 sm:px-10 sm:pb-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="display text-sm">Fede Gas</span>
          <span className="label">Seminario de tatuaje a color · Dos Hermanas, Sevilla</span>
          <span className="flex gap-5">
            <Link href="/dudas" className="label underline underline-offset-4 hover:text-bone">
              Dudas
            </Link>
            <Link href="/privacidad" className="label underline underline-offset-4 hover:text-bone">
              Privacidad
            </Link>
            <Link href="/aviso-legal" className="label underline underline-offset-4 hover:text-bone">
              Aviso legal
            </Link>
          </span>
        </div>
        <div className="mx-auto mt-6 max-w-6xl">
          <Link href="/panel" prefetch={false} rel="nofollow" className="text-[11px] text-bone-dim/50 hover:text-bone-dim">
            Acceso panel
          </Link>
        </div>
      </footer>

      <Suspense fallback={<CtaFija texto={ed.corto} detalle="Grupos de 5" />}>
        <CtaFijaConPlazas />
      </Suspense>
    </main>
  );
}
