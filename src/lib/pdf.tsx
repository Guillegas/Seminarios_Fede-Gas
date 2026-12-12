import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Document, Font, Image as PdfImage, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { INSTAGRAM_URL, SEMINARIO, SITE_URL, euros } from "@/lib/site";

// PDF personalizados que se adjuntan a los emails:
// 1. Plaza pre-reservada: llega a todos los que envían la solicitud.
// 2. Plaza confirmada: lo envía Fede desde el panel cuando acepta a alguien (pago de la reserva).
// Diseño: foto solo en la portada; el resto, bloques numerados con texto que explica cada cosa.
// Recursos en src/assets/pdf (la ilustración del kit sale de scripts/ilustracion-kit.tsx).

export type DatosPdf = {
  nombre: string;
  /** Fechas del fin de semana, p. ej. "sábado 3 y domingo 4 de abril de 2027" */
  fechas: string;
  enlaceDudas: string;
};

export type DatosPdfConfirmada = DatosPdf & {
  /** Último día para pagar la reserva, ya formateado */
  limiteReserva: string;
};

/** Valor del kit de productos que se lleva cada alumno (se muestra como «+300 €» / «más de 300 €») */
const VALOR_KIT = 300;

const ASSETS = join(process.cwd(), "src/assets/pdf");
const fuente = (f: string) => join(ASSETS, f);

Font.register({ family: "Display", src: fuente("ArchivoBlack-Regular.ttf") });
Font.register({
  family: "Plex",
  fonts: [
    { src: fuente("IBMPlexSans-Regular.ttf"), fontWeight: 400 },
    { src: fuente("IBMPlexSans-SemiBold.ttf"), fontWeight: 600 },
    { src: fuente("IBMPlexSans-Bold.ttf"), fontWeight: 700 },
  ],
});
Font.register({ family: "Mono", src: fuente("IBMPlexMono-Medium.ttf") });
// Sin guiones de partición: las palabras no se cortan
Font.registerHyphenationCallback((palabra) => [palabra]);

const NEGRO = "#09090b";
const NEGRO_2 = "#18181b";
const BORDE_OSCURO = "#3f3f46";
const ACENTO = "#ff5a1f";
const GRIS = "#71717a";
const GRIS_TEXTO = "#3f3f46";
const GRIS_CLARO = "#a1a1aa";
const CLARO = "#f4f4f5";
const BORDE = "#e4e4e7";
const BLANCO = "#ffffff";

const ANCHO = 595.28;
const ALTO = 841.89;
const MARGEN = 40;
const UTIL = ANCHO - MARGEN * 2;

const s = StyleSheet.create({
  pagina: { fontFamily: "Plex", fontSize: 9.5, lineHeight: 1.5, color: NEGRO, backgroundColor: BLANCO, paddingTop: MARGEN, paddingHorizontal: MARGEN, paddingBottom: 56 },
  paginaOscura: { fontFamily: "Plex", fontSize: 9.5, lineHeight: 1.5, color: CLARO, backgroundColor: NEGRO, paddingTop: MARGEN, paddingHorizontal: MARGEN, paddingBottom: 56 },
  portada: { fontFamily: "Plex", fontSize: 10, lineHeight: 1.5, color: CLARO, backgroundColor: NEGRO },
  fondo: { position: "absolute", top: 0, left: 0, width: ANCHO, height: ALTO - 1, objectFit: "cover" },
  marca: { fontFamily: "Mono", fontSize: 7.5, letterSpacing: 2.2, color: ACENTO, textTransform: "uppercase" },
  etiqueta: { fontFamily: "Mono", fontSize: 7, letterSpacing: 1.6, textTransform: "uppercase", color: GRIS },
  h1: { fontFamily: "Display", fontSize: 24, textTransform: "uppercase", lineHeight: 1 },
  h3: { fontFamily: "Display", fontSize: 11.5, textTransform: "uppercase", lineHeight: 1.15 },
  negrita: { fontWeight: 700 },
  pie: {
    position: "absolute",
    bottom: 22,
    left: MARGEN,
    right: MARGEN,
    flexDirection: "row",
    justifyContent: "space-between",
    fontFamily: "Mono",
    fontSize: 6.5,
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
});

// ───────────── Recursos (se leen una vez por instancia) ─────────────

const ARCHIVOS = {
  portadaPre: "portada-pre.jpg",
  portadaConf: "portada-conf.jpg",
  fede: "fede.jpg",
  kit: "kit.jpg",
} as const;
type Recursos = Record<keyof typeof ARCHIVOS, Buffer>;

let recursos: Promise<Recursos> | null = null;
function cargarRecursos() {
  recursos ??= Promise.all(
    Object.entries(ARCHIVOS).map(async ([k, f]) => [k, await readFile(join(ASSETS, f))] as const),
  ).then((pares) => Object.fromEntries(pares) as Recursos);
  return recursos;
}
const jpg = (data: Buffer) => ({ data, format: "jpg" as const });

const nombrePila = (n: string) => n.trim().split(/\s+/)[0];
const web = () => SITE_URL.replace(/^https?:\/\//, "");

// ───────────── Piezas comunes ─────────────

/**
 * Degradado a negro por capas (react-pdf no tiene gradientes en View).
 * Cada capa va desde su inicio hasta el extremo, así se acumulan sin dejar líneas entre ellas.
 */
function Degradado({ desde, hasta, opacidadMax, invertido = false }: { desde: number; hasta: number; opacidadMax: number; invertido?: boolean }) {
  const capas = 40;
  const paso = (hasta - desde) / capas;
  const o = 1 - Math.pow(1 - opacidadMax, 1 / capas);
  return (
    <>
      {Array.from({ length: capas }, (_, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: 0,
            width: ANCHO,
            top: invertido ? desde : desde + i * paso,
            height: hasta - desde - i * paso,
            backgroundColor: NEGRO,
            opacity: o,
          }}
        />
      ))}
    </>
  );
}

function Pie({ oscuro = false, texto }: { oscuro?: boolean; texto: string }) {
  const color = oscuro ? GRIS : GRIS_CLARO;
  return (
    <View style={[s.pie, { color }]} fixed>
      <Text>Fede Gas · {texto}</Text>
      <Link src={SITE_URL} style={{ color, textDecoration: "none" }}>
        {web()}
      </Link>
      <Link src={INSTAGRAM_URL} style={{ color, textDecoration: "none" }}>
        @fede_gas_tattoo
      </Link>
    </View>
  );
}

/** Cabecera de página: antetítulo naranja + título grande + entradilla opcional */
function Cabecera({ pre, titulo, entrada, oscuro = false }: { pre: string; titulo: string; entrada?: string; oscuro?: boolean }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={s.marca}>{pre}</Text>
      <Text style={[s.h1, { marginTop: 6, color: oscuro ? BLANCO : NEGRO }]}>{titulo}</Text>
      {entrada && <Text style={{ marginTop: 8, fontSize: 10.5, color: oscuro ? "#d4d4d8" : GRIS_TEXTO, maxWidth: 440 }}>{entrada}</Text>}
    </View>
  );
}

/** Bloque numerado: número grande a la izquierda, título y texto a la derecha */
function Bloque({ n, titulo, children, oscuro = false }: { n: string; titulo: string; children: React.ReactNode; oscuro?: boolean }) {
  return (
    <View
      wrap={false}
      style={{
        flexDirection: "row",
        gap: 14,
        paddingVertical: 12,
        borderTopWidth: 0.7,
        borderTopColor: oscuro ? BORDE_OSCURO : BORDE,
      }}
    >
      <Text style={{ fontFamily: "Display", fontSize: 18, color: ACENTO, width: 30, lineHeight: 1 }}>{n}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[s.h3, { color: oscuro ? BLANCO : NEGRO }]}>{titulo}</Text>
        <View style={{ marginTop: 4 }}>{children}</View>
      </View>
    </View>
  );
}

function Parrafo({ children, oscuro = false, mt = 0 }: { children: React.ReactNode; oscuro?: boolean; mt?: number }) {
  return <Text style={{ color: oscuro ? "#d4d4d8" : GRIS_TEXTO, marginTop: mt }}>{children}</Text>;
}

/** Fila etiqueta/valor dentro de un bloque */
function Dato({ k, v, oscuro = false }: { k: string; v: string; oscuro?: boolean }) {
  return (
    <View style={{ flexDirection: "row", marginTop: 4 }}>
      <Text style={[s.etiqueta, { width: 70, paddingTop: 2, color: oscuro ? GRIS_CLARO : GRIS }]}>{k}</Text>
      <Text style={{ flex: 1, fontWeight: 600, color: oscuro ? BLANCO : NEGRO }}>{v}</Text>
    </View>
  );
}

// ───────────── Portada (única página con foto) ─────────────

function Portada({ foto, chip, titulo, entrada, datos }: { foto: Buffer; chip: string; titulo: string; entrada: string; datos: [string, string][] }) {
  return (
    <Page size="A4" style={s.portada}>
      <View style={{ position: "relative", width: ANCHO, height: ALTO - 1 }}>
        <PdfImage src={jpg(foto)} style={s.fondo} />
        <Degradado desde={0} hasta={160} opacidadMax={0.7} invertido />
        <Degradado desde={260} hasta={ALTO - 1} opacidadMax={0.96} />

        <View style={{ position: "absolute", top: MARGEN, left: MARGEN, right: MARGEN, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={s.marca}>Fede Gas · Seminario de tatuaje a color</Text>
          <Text style={[s.marca, { color: CLARO }]}>Dos Hermanas · Sevilla</Text>
        </View>

        <View style={{ position: "absolute", left: MARGEN, right: MARGEN, bottom: 54 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              alignSelf: "flex-start",
              gap: 6,
              borderRadius: 999,
              paddingVertical: 5,
              paddingHorizontal: 11,
              backgroundColor: "rgba(255,90,31,0.16)",
              borderWidth: 1,
              borderColor: ACENTO,
            }}
          >
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: ACENTO }} />
            <Text style={{ fontFamily: "Mono", fontSize: 7.5, letterSpacing: 1.8, color: ACENTO, textTransform: "uppercase" }}>{chip}</Text>
          </View>

          <Text style={{ fontFamily: "Display", textTransform: "uppercase", lineHeight: 0.98, fontSize: 50, marginTop: 14, color: BLANCO }}>{titulo}</Text>
          <Text style={{ fontSize: 12, marginTop: 14, color: "#d4d4d8", maxWidth: 420, lineHeight: 1.55 }}>{entrada}</Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 22, gap: 8 }}>
            {datos.map(([k, v]) => (
              <View
                key={k}
                style={{
                  width: (UTIL - 8) / 2,
                  backgroundColor: "rgba(24,24,27,0.85)",
                  borderWidth: 0.8,
                  borderColor: BORDE_OSCURO,
                  borderRadius: 10,
                  paddingVertical: 10,
                  paddingHorizontal: 13,
                }}
              >
                <Text style={[s.etiqueta, { color: ACENTO }]}>{k}</Text>
                <Text style={{ fontWeight: 600, fontSize: 11, marginTop: 3, color: BLANCO, lineHeight: 1.35 }}>{v}</Text>
              </View>
            ))}
          </View>
        </View>
        <Pie oscuro texto="Seminario de tatuaje a color" />
      </View>
    </Page>
  );
}

// ───────────── Página: el seminario (común a los dos PDF) ─────────────

const TEMAS_DIA_1: [string, string][] = [
  ["Paleta cromática", "Cómo construir la paleta de cada pieza y elegir tonos que funcionen en la piel."],
  ["Fusión de colores", "Transiciones y degradados limpios entre colores, sin manchas ni parches."],
  ["Voltajes", "Cómo ajustar la máquina según la zona, la aguja y el efecto que buscas."],
  ["Agujas", "Qué configuración usar en cada momento: líneas, rellenos, sombras y detalle."],
  ["Calcos", "Preparar y colocar el diseño para que la pieza funcione sobre el cuerpo."],
  ["Materiales", "Tintas, cartuchos y todo lo que influye en el resultado y en la curación."],
];

function PaginaSeminario({ pie }: { pie: string }) {
  return (
    <Page size="A4" style={s.pagina}>
      <Cabecera
        pre="El seminario"
        titulo={"Dos días de técnica,\nmano a mano"}
        entrada="Un fin de semana intensivo en el estudio de Fede, en un grupo de 5 tatuadores de nivel parecido. Nos centramos en el aspecto más técnico del tatuaje a color: lo que solo se consigue con alguien con experiencia a tu lado, no con un tutorial."
      />

      {/* Día 1 */}
      <View wrap={false} style={{ backgroundColor: NEGRO, borderRadius: 16, padding: 18 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontFamily: "Mono", fontSize: 7.5, letterSpacing: 1.8, color: ACENTO, textTransform: "uppercase" }}>Día 1 · Teoría</Text>
          <Text style={{ fontFamily: "Mono", fontSize: 7, letterSpacing: 1.4, color: GRIS_CLARO, textTransform: "uppercase" }}>
            {SEMINARIO.horarioCorto}
          </Text>
        </View>
        <Text style={[s.h3, { fontSize: 15, color: BLANCO, marginTop: 6 }]}>Teoría del color, a fondo</Text>
        <Text style={{ color: "#d4d4d8", marginTop: 5 }}>
          Fede explica todo lo que hay detrás de un buen tatuaje a color, con ejemplos reales de su trabajo y
          resolviendo las dudas de cada alumno.
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 12, gap: 8 }}>
          {TEMAS_DIA_1.map(([t, d]) => (
            <View key={t} style={{ width: (UTIL - 36 - 16) / 3, backgroundColor: NEGRO_2, borderRadius: 10, padding: 10 }}>
              <View style={{ width: 14, height: 2.5, backgroundColor: ACENTO, marginBottom: 6 }} />
              <Text style={{ fontWeight: 700, fontSize: 9.5, color: BLANCO }}>{t}</Text>
              <Text style={{ fontSize: 8, color: GRIS_CLARO, marginTop: 2, lineHeight: 1.4 }}>{d}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Día 2 */}
      <View wrap={false} style={{ marginTop: 10, backgroundColor: CLARO, borderRadius: 16, padding: 18 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={{ fontFamily: "Mono", fontSize: 7.5, letterSpacing: 1.8, color: ACENTO, textTransform: "uppercase" }}>Día 2 · Práctica</Text>
          <Text style={{ fontFamily: "Mono", fontSize: 7, letterSpacing: 1.4, color: GRIS, textTransform: "uppercase" }}>{SEMINARIO.horarioCorto}</Text>
        </View>
        <Text style={[s.h3, { fontSize: 15, marginTop: 6 }]}>Retrato a color en piel sintética</Text>
        <Text style={{ color: GRIS_TEXTO, marginTop: 5 }}>
          Llevas a la práctica todo lo del primer día haciendo un retrato a color en piel sintética, completamente
          guiado y con asistencia en todo momento.
        </Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 12 }}>
          {[
            ["Mano a mano", "Fede está a tu lado durante toda la pieza para que mejores tu nivel todo lo posible."],
            ["Corrección en directo", "Ves al momento qué cambiar en la máquina, la aguja o la mano, y por qué."],
            ["Grupo de tu nivel", "Cinco alumnos de nivel parecido: nadie va perdido y nadie se aburre."],
          ].map(([t, d]) => (
            <View key={t} style={{ flex: 1, backgroundColor: BLANCO, borderRadius: 10, padding: 10 }}>
              <View style={{ width: 14, height: 2.5, backgroundColor: ACENTO, marginBottom: 6 }} />
              <Text style={{ fontWeight: 700, fontSize: 9.5 }}>{t}</Text>
              <Text style={{ fontSize: 8, color: GRIS, marginTop: 2, lineHeight: 1.4 }}>{d}</Text>
            </View>
          ))}
        </View>
      </View>

      <View wrap={false} style={{ marginTop: 10, flexDirection: "row", gap: 10 }}>
        <View style={{ flex: 1, borderWidth: 0.8, borderColor: BORDE, borderRadius: 12, padding: 12 }}>
          <Text style={[s.etiqueta, { color: ACENTO }]}>Horario</Text>
          <Text style={{ fontWeight: 700, marginTop: 3 }}>{SEMINARIO.horarioCorto}, los dos días</Text>
          <Text style={{ fontSize: 8.5, color: GRIS }}>Con una hora de descanso para comer.</Text>
        </View>
        <View style={{ flex: 1, borderWidth: 0.8, borderColor: BORDE, borderRadius: 12, padding: 12 }}>
          <Text style={[s.etiqueta, { color: ACENTO }]}>Tú solo traes</Text>
          <Text style={{ fontWeight: 700, marginTop: 3 }}>Tu máquina</Text>
          <Text style={{ fontSize: 8.5, color: GRIS }}>Del resto nos encargamos nosotros, también de la piel sintética.</Text>
        </View>
      </View>
      <Pie texto={pie} />
    </Page>
  );
}

// ───────────── Página: kit (común a los dos PDF) ─────────────

function PaginaKit({ r, enlaceDudas, pie }: { r: Recursos; enlaceDudas: string; pie: string }) {
  const contenido: [string, string][] = [
    ["Agujas EZ", "Cartuchos de agujas para la práctica y para seguir trabajando después en tu estudio."],
    ["Tintas Radiant y Hype", "Colores con los que trabajarás el retrato del segundo día."],
    ["Productos Proton", "Material de Proton incluido en el lote de cada alumno."],
    ["Es tuyo", "Lo usas durante el seminario y te lo llevas a casa al terminar."],
  ];
  return (
    <Page size="A4" style={s.paginaOscura}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Cabecera oscuro pre="Material incluido" titulo={"Tu kit de\nproductos"} />
        <View style={{ backgroundColor: ACENTO, borderRadius: 14, paddingVertical: 9, paddingHorizontal: 14, alignItems: "flex-end" }}>
          <Text style={{ fontFamily: "Mono", fontSize: 7, letterSpacing: 1.6, color: NEGRO, textTransform: "uppercase" }}>Valorado en</Text>
          <Text style={{ fontFamily: "Display", fontSize: 26, color: NEGRO, lineHeight: 1 }}>+{euros(VALOR_KIT)}</Text>
        </View>
      </View>

      <PdfImage src={jpg(r.kit)} style={{ width: UTIL, height: UTIL / 1.6, borderRadius: 16 }} />

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
        {contenido.map(([t, d]) => (
          <View key={t} style={{ width: (UTIL - 8) / 2, backgroundColor: NEGRO_2, borderRadius: 12, padding: 12 }}>
            <View style={{ width: 14, height: 2.5, backgroundColor: ACENTO, marginBottom: 6 }} />
            <Text style={{ fontWeight: 700, fontSize: 10, color: BLANCO }}>{t}</Text>
            <Text style={{ fontSize: 8.5, color: GRIS_CLARO, marginTop: 2 }}>{d}</Text>
          </View>
        ))}
      </View>

      <View style={{ marginTop: 10, borderWidth: 0.8, borderColor: ACENTO, borderRadius: 12, padding: 12, flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Text style={{ fontFamily: "Display", fontSize: 20, color: ACENTO }}>+1</Text>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: 700, fontSize: 10, color: BLANCO }}>Regalo: 1 mes gratis de Inkprep</Text>
          <Text style={{ fontSize: 8.5, color: GRIS_CLARO }}>La app para tatuadores. En el seminario te daremos tu código personal.</Text>
        </View>
      </View>

      <Link
        src={enlaceDudas}
        style={{
          marginTop: 14,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          borderRadius: 999,
          backgroundColor: CLARO,
          paddingVertical: 9,
          paddingLeft: 18,
          paddingRight: 9,
          textDecoration: "none",
        }}
      >
        <View>
          <Text style={{ fontSize: 10.5, fontWeight: 700, color: NEGRO }}>¿Tienes dudas? Escríbenos</Text>
          <Text style={{ fontSize: 8, color: GRIS }}>Los emails no admiten respuesta · {web()}/dudas</Text>
        </View>
        <View style={{ backgroundColor: NEGRO, borderRadius: 999, width: 26, height: 26, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color: ACENTO, fontSize: 13, fontWeight: 700 }}>→</Text>
        </View>
      </Link>
      <Pie oscuro texto={pie} />
    </Page>
  );
}

// ───────────── PDF 1 · Plaza pre-reservada ─────────────

function PreReservada({ nombre, fechas, enlaceDudas, r }: DatosPdf & { r: Recursos }) {
  const pie = "Plaza pre-reservada";
  const pasos: [string, string, boolean][] = [
    ["Solicitud enviada", "Hecho", true],
    ["Fede revisa tu trabajo", "Ahora", false],
    ["Respuesta por WhatsApp", "Máx. 24 h", false],
    ["Confirmas tu plaza", "Por email", false],
  ];
  return (
    <Document title={`Plaza pre-reservada · Seminario Fede Gas · ${nombre}`} author="Fede Gas" language="es">
      <Portada
        foto={r.portadaPre}
        chip="Plaza pre-reservada"
        titulo={"Tu plaza\nestá guardada"}
        entrada={`Hola, ${nombrePila(nombre)}. Gracias por tu solicitud: te hemos reservado un hueco en el seminario de tatuaje a color de Fede Gas, en un grupo reducido de 5 tatuadores.`}
        datos={[
          ["Fecha", fechas],
          ["Horario", `${SEMINARIO.horarioCorto} · 1 h para comer`],
          ["Lugar", "Estudio de Fede Gas · Dos Hermanas (Sevilla)"],
          ["Tarifa", euros(SEMINARIO.tarifa)],
        ]}
      />

      <Page size="A4" style={s.pagina}>
        <Cabecera pre="Qué pasa ahora" titulo="Tu solicitud, paso a paso" />

        {/* Línea de pasos */}
        <View style={{ flexDirection: "row", gap: 6, marginBottom: 14 }}>
          {pasos.map(([t, c, hecho], i) => (
            <View
              key={t}
              style={{
                flex: 1,
                borderRadius: 10,
                padding: 10,
                backgroundColor: hecho ? NEGRO : i === 1 ? "#fff1eb" : CLARO,
                borderWidth: i === 1 ? 0.8 : 0,
                borderColor: ACENTO,
              }}
            >
              <Text style={{ fontFamily: "Display", fontSize: 14, color: hecho ? ACENTO : i === 1 ? ACENTO : GRIS_CLARO }}>{`0${i + 1}`}</Text>
              <Text style={{ fontWeight: 700, fontSize: 9, marginTop: 4, color: hecho ? BLANCO : NEGRO, lineHeight: 1.25 }}>{t}</Text>
              <Text style={{ fontFamily: "Mono", fontSize: 6.5, letterSpacing: 1.2, marginTop: 4, textTransform: "uppercase", color: hecho ? GRIS_CLARO : GRIS }}>
                {hecho ? `✓ ${c}` : c}
              </Text>
            </View>
          ))}
        </View>

        <Bloque n="01" titulo="Fede revisa tu trabajo personalmente">
          <View style={{ flexDirection: "row", gap: 12, alignItems: "flex-start" }}>
            <View style={{ flex: 1 }}>
              <Parrafo>
                Fede mira tu portfolio para conocer tu nivel, tus puntos fuertes y lo que más te conviene trabajar. Con
                eso forma grupos de 5 tatuadores de nivel parecido y prepara el seminario para que cada alumno avance
                todo lo posible.
              </Parrafo>
              <Parrafo mt={4}>
                <Text style={s.negrita}>+20 años tatuando</Text> · <Text style={s.negrita}>+20 premios internacionales</Text> ·{" "}
                <Text style={s.negrita}>jurado en convenciones</Text>.
              </Parrafo>
            </View>
            <PdfImage src={jpg(r.fede)} style={{ width: 64, height: 64, borderRadius: 32, objectFit: "cover" }} />
          </View>
        </Bloque>

        <Bloque n="02" titulo="Respuesta en menos de 24 horas, por WhatsApp">
          <Parrafo>
            En un máximo de 24 horas te escribiremos al teléfono que nos diste para decirte si has entrado. Si es que
            sí, te llegará además un email con la confirmación y los pasos para asegurar tu plaza.
          </Parrafo>
        </Bloque>

        <Bloque n="03" titulo="Fecha, horario y lugar">
          <Dato k="Fecha" v={fechas} />
          <Dato k="Horario" v={`${SEMINARIO.horarioCorto} los dos días, con una hora de descanso para comer`} />
          <Dato k="Lugar" v="Estudio de Fede Gas, Dos Hermanas (Sevilla). La dirección exacta te la enviamos al confirmar tu plaza." />
        </Bloque>

        <Bloque n="04" titulo={`Tarifa: ${euros(SEMINARIO.tarifa)}`}>
          <Parrafo>
            Incluye los dos días de seminario, el material para la práctica y tu kit de productos valorado en más de{" "}
            {euros(VALOR_KIT)}. Si entras, aseguras la plaza con una reserva y el resto se paga al llegar: te lo
            explicamos todo en el email de confirmación.
          </Parrafo>
        </Bloque>

        <Bloque n="05" titulo="¿Tienes dudas?">
          <Parrafo>
            Los emails que te enviamos no admiten respuesta. Escríbenos desde{" "}
            <Link src={enlaceDudas} style={{ color: ACENTO, fontWeight: 700, textDecoration: "none" }}>
              {web()}/dudas
            </Link>{" "}
            y te contestaremos lo antes posible.
          </Parrafo>
        </Bloque>
        <Pie texto={pie} />
      </Page>

      <PaginaSeminario pie={pie} />
      <PaginaKit r={r} enlaceDudas={enlaceDudas} pie={pie} />
    </Document>
  );
}

// ───────────── PDF 2 · Plaza confirmada ─────────────

function Confirmada({ nombre, fechas, enlaceDudas, limiteReserva, r }: DatosPdfConfirmada & { r: Recursos }) {
  const pie = "Plaza confirmada";
  const direccion = SEMINARIO.direccion ?? "Dos Hermanas (Sevilla). Te enviaremos la ubicación exacta por WhatsApp.";
  return (
    <Document title={`Plaza confirmada · Seminario Fede Gas · ${nombre}`} author="Fede Gas" language="es">
      <Portada
        foto={r.portadaConf}
        chip="Plaza confirmada"
        titulo={"Estás\ndentro"}
        entrada={`¡Enhorabuena, ${nombrePila(nombre)}! Fede ha revisado tu trabajo y tienes plaza en el seminario. Solo falta un paso para asegurarla: la reserva.`}
        datos={[
          ["Fecha", fechas],
          ["Horario", `${SEMINARIO.horarioCorto} · 1 h para comer`],
          ["Dirección", SEMINARIO.direccion ?? "Dos Hermanas (Sevilla)"],
          ["Tarifa", euros(SEMINARIO.tarifa)],
        ]}
      />

      <Page size="A4" style={s.pagina}>
        <Cabecera
          pre={`Tienes ${SEMINARIO.diasReserva} días`}
          titulo="Asegura tu plaza"
          entrada={`Tu plaza queda guardada ${SEMINARIO.diasReserva} días. Para asegurarla, haz la reserva por Bizum con estos datos:`}
        />

        {/* Tarjeta de pago */}
        <View wrap={false} style={{ backgroundColor: NEGRO, borderRadius: 18, overflow: "hidden", flexDirection: "row" }}>
          <View style={{ flex: 1, padding: 18 }}>
            <Text style={[s.etiqueta, { color: GRIS_CLARO }]}>Bizum al número</Text>
            <Text style={{ fontFamily: "Display", fontSize: 28, color: BLANCO, marginTop: 4, letterSpacing: 1, lineHeight: 1.15 }}>{SEMINARIO.bizum}</Text>
            <Text style={[s.etiqueta, { color: GRIS_CLARO, marginTop: 10 }]}>Concepto</Text>
            <Text style={{ fontSize: 13, fontWeight: 700, color: BLANCO, marginTop: 2 }}>{SEMINARIO.conceptoBizum(nombre)}</Text>
            <Text style={[s.etiqueta, { color: GRIS_CLARO, marginTop: 10 }]}>Antes del</Text>
            <Text style={{ fontSize: 13, fontWeight: 700, color: ACENTO, marginTop: 2 }}>{limiteReserva}</Text>
          </View>
          <View style={{ width: 165, backgroundColor: ACENTO, padding: 18, justifyContent: "space-between" }}>
            <Text style={{ fontFamily: "Mono", fontSize: 7, letterSpacing: 1.6, color: NEGRO, textTransform: "uppercase" }}>Reserva</Text>
            <Text style={{ fontFamily: "Display", fontSize: 36, color: NEGRO, lineHeight: 1 }}>{euros(SEMINARIO.reserva)}</Text>
            <Text style={{ fontSize: 8.5, color: NEGRO }}>de {euros(SEMINARIO.tarifa)} en total</Text>
          </View>
        </View>

        <View style={{ marginTop: 14 }}>
          <Bloque n="01" titulo={`Reserva de ${euros(SEMINARIO.reserva)} por Bizum`}>
            <Parrafo>
              Hazla antes del <Text style={s.negrita}>{limiteReserva}</Text> con el concepto{" "}
              <Text style={s.negrita}>«{SEMINARIO.conceptoBizum(nombre)}»</Text>. Si en {SEMINARIO.diasReserva} días no
              la recibimos, la plaza se libera para la siguiente persona.
            </Parrafo>
          </Bloque>
          <Bloque n="02" titulo={`${euros(SEMINARIO.restoAlLlegar)} en persona, al llegar`}>
            <Parrafo>El resto de la tarifa se paga el primer día del seminario, al llegar al estudio.</Parrafo>
          </Bloque>
          <Bloque n="03" titulo="Si no puedes venir">
            <Parrafo>
              Si cancelas, te devolvemos el 50 % de la reserva: <Text style={s.negrita}>{euros(SEMINARIO.devolucionCancelacion)}</Text>.
            </Parrafo>
          </Bloque>
          <Bloque n="04" titulo="Dónde y cuándo">
            <Dato k="Fecha" v={fechas} />
            <Dato k="Horario" v={`${SEMINARIO.horarioCorto} los dos días, con una hora de descanso para comer`} />
            <Dato k="Dirección" v={`Estudio de Fede Gas · ${direccion}`} />
          </Bloque>
          <Bloque n="05" titulo="¿Tienes dudas?">
            <Parrafo>
              Escríbenos desde{" "}
              <Link src={enlaceDudas} style={{ color: ACENTO, fontWeight: 700, textDecoration: "none" }}>
                {web()}/dudas
              </Link>{" "}
              y te contestaremos lo antes posible.
            </Parrafo>
          </Bloque>
        </View>
        <Pie texto={pie} />
      </Page>

      <PaginaSeminario pie={pie} />
      <PaginaKit r={r} enlaceDudas={enlaceDudas} pie={pie} />
    </Document>
  );
}

export async function generarPdf(datos: DatosPdf) {
  return renderToBuffer(<PreReservada {...datos} r={await cargarRecursos()} />);
}

export async function generarPdfConfirmada(datos: DatosPdfConfirmada) {
  return renderToBuffer(<Confirmada {...datos} r={await cargarRecursos()} />);
}
