import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Document, Font, Image as PdfImage, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { INSTAGRAM_URL, SEMINARIO, SITE_URL, euros } from "@/lib/site";

// PDF personalizados que se adjuntan a los emails:
// 1. Plaza pre-reservada: llega a todos los que envían la solicitud.
// 2. Plaza confirmada: lo envía Fede desde el panel cuando acepta a alguien (pago de la reserva).
// Fotos, fuentes e ilustración del kit en src/assets/pdf (la ilustración sale de scripts/ilustracion-kit.tsx).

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

/** Valor del kit de productos que se lleva cada alumno */
const VALOR_KIT = 300;

const ASSETS = join(process.cwd(), "src/assets");
const fuente = (f: string) => join(ASSETS, "pdf", f);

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
const ACENTO = "#ff5a1f";
const GRIS = "#71717a";
const GRIS_CLARO = "#a1a1aa";
const CLARO = "#f4f4f5";
const BLANCO = "#ffffff";

const ANCHO = 595.28;
const ALTO = 841.89;
const MARGEN = 40;

const s = StyleSheet.create({
  pagina: { fontFamily: "Plex", fontSize: 10, lineHeight: 1.5, color: NEGRO, backgroundColor: BLANCO },
  paginaOscura: { fontFamily: "Plex", fontSize: 10, lineHeight: 1.5, color: CLARO, backgroundColor: NEGRO },
  fondo: { position: "absolute", top: 0, left: 0, width: ANCHO, height: ALTO - 1, objectFit: "cover" },
  marca: { fontFamily: "Mono", fontSize: 7.5, letterSpacing: 2.2, color: ACENTO, textTransform: "uppercase" },
  etiqueta: { fontFamily: "Mono", fontSize: 7, letterSpacing: 1.6, textTransform: "uppercase", color: GRIS },
  display: { fontFamily: "Display", textTransform: "uppercase", lineHeight: 0.98 },
  h2: { fontFamily: "Display", fontSize: 22, textTransform: "uppercase", lineHeight: 1 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 11,
    gap: 6,
  },
  punto: { width: 6, height: 6, borderRadius: 3, backgroundColor: ACENTO },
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
  dia1: "dia1.jpg",
  dia2: "dia2.jpg",
  kit: "kit.jpg",
  mini01: "mini-01.jpg",
  mini02: "mini-02.jpg",
  mini03: "mini-03.jpg",
  mini07: "mini-07.jpg",
} as const;
type Recursos = Record<keyof typeof ARCHIVOS, Buffer>;

let recursos: Promise<Recursos> | null = null;
function cargarRecursos() {
  recursos ??= Promise.all(
    Object.entries(ARCHIVOS).map(async ([k, f]) => [k, await readFile(join(ASSETS, "pdf", f))] as const),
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
            height: invertido ? hasta - desde - i * paso : hasta - desde - i * paso,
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

function Titulo({ pre, titulo, oscuro = false }: { pre: string; titulo: string; oscuro?: boolean }) {
  return (
    <View>
      <Text style={s.marca}>{pre}</Text>
      <Text style={[s.h2, { marginTop: 6, color: oscuro ? CLARO : NEGRO }]}>{titulo}</Text>
    </View>
  );
}

// ───────────── Página 1 · Portada ─────────────

function Portada({
  foto,
  chip,
  titulo,
  entrada,
  datos,
}: {
  foto: Buffer;
  chip: string;
  titulo: string;
  entrada: string;
  datos: [string, string][];
}) {
  return (
    <Page size="A4" style={s.paginaOscura}>
        <View style={{ position: "relative", width: ANCHO, height: ALTO - 1 }}>
        <PdfImage src={jpg(foto)} style={s.fondo} />
        <Degradado desde={0} hasta={160} opacidadMax={0.7} invertido />
        <Degradado desde={260} hasta={ALTO - 1} opacidadMax={0.96} />

        <View style={{ position: "absolute", top: MARGEN, left: MARGEN, right: MARGEN, flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={s.marca}>Fede Gas · Seminario de tatuaje a color</Text>
          <Text style={[s.marca, { color: CLARO }]}>Dos Hermanas · Sevilla</Text>
        </View>

        <View style={{ position: "absolute", left: MARGEN, right: MARGEN, bottom: 54 }}>
          <View style={[s.chip, { backgroundColor: "rgba(255,90,31,0.16)", borderWidth: 1, borderColor: ACENTO }]}>
            <View style={s.punto} />
            <Text style={{ fontFamily: "Mono", fontSize: 7.5, letterSpacing: 1.8, color: ACENTO, textTransform: "uppercase" }}>
              {chip}
            </Text>
          </View>

          <Text style={[s.display, { fontSize: 50, marginTop: 14, color: BLANCO }]}>{titulo}</Text>
          <Text style={{ fontSize: 12, marginTop: 14, color: "#d4d4d8", maxWidth: 420, lineHeight: 1.55 }}>{entrada}</Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 22, gap: 8 }}>
            {datos.map(([k, v]) => (
              <View
                key={k}
                style={{
                  width: (ANCHO - MARGEN * 2 - 8) / 2,
                  backgroundColor: "rgba(24,24,27,0.85)",
                  borderWidth: 0.8,
                  borderColor: "#3f3f46",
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

// ───────────── Bloques de contenido ─────────────

function Dinamica({ r }: { r: Recursos }) {
  const dias = [
    {
      img: r.dia1,
      n: "Día 1",
      titulo: "Teoría del color, a fondo",
      texto: "Todo lo que hay detrás de un buen color, explicado por Fede con ejemplos reales.",
      temas: ["Paleta cromática", "Fusión de colores", "Voltajes", "Agujas", "Calcos", "Materiales"],
    },
    {
      img: r.dia2,
      n: "Día 2",
      titulo: "Retrato a color en piel sintética",
      texto:
        "Práctica completamente guiada y con asistencia en todo momento. Fede estará mano a mano contigo para que mejores tu nivel todo lo posible.",
      temas: ["Práctica guiada", "Mano a mano", "Corrección en directo"],
    },
  ];
  return (
    <View wrap={false}>
      <Titulo pre="Dos días intensivos" titulo="Dinámica del seminario" />
      <View style={{ flexDirection: "row", gap: 12, marginTop: 14 }}>
        {dias.map((d) => (
          <View key={d.n} style={{ flex: 1, backgroundColor: CLARO, borderRadius: 14, overflow: "hidden" }}>
            <View>
              <PdfImage src={jpg(d.img)} style={{ width: "100%", height: 112, objectFit: "cover" }} />
              <View
                style={{
                  position: "absolute",
                  top: 10,
                  left: 10,
                  backgroundColor: ACENTO,
                  borderRadius: 999,
                  paddingVertical: 3,
                  paddingHorizontal: 9,
                }}
              >
                <Text style={{ fontFamily: "Mono", fontSize: 7.5, letterSpacing: 1.6, color: NEGRO, textTransform: "uppercase" }}>
                  {d.n}
                </Text>
              </View>
            </View>
            <View style={{ padding: 13 }}>
              <Text style={{ fontFamily: "Display", fontSize: 12.5, textTransform: "uppercase", lineHeight: 1.1 }}>{d.titulo}</Text>
              <Text style={{ marginTop: 6, fontSize: 9.5, color: "#3f3f46" }}>{d.texto}</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 9 }}>
                {d.temas.map((t) => (
                  <Text
                    key={t}
                    style={{
                      fontSize: 7.5,
                      fontWeight: 600,
                      backgroundColor: BLANCO,
                      borderRadius: 999,
                      paddingVertical: 2.5,
                      paddingHorizontal: 7,
                      borderWidth: 0.6,
                      borderColor: "#d4d4d8",
                    }}
                  >
                    {t}
                  </Text>
                ))}
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

/** Página oscura del kit: maletín, valor, qué traer, regalo Inkprep y dudas */
function PaginaKit({ r, enlaceDudas, pie }: { r: Recursos; enlaceDudas: string; pie: string }) {
  const anchoKit = ANCHO - MARGEN * 2;
  return (
    <Page size="A4" style={s.paginaOscura}>
      <View style={{ paddingHorizontal: MARGEN, paddingTop: MARGEN }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
          <Titulo pre="Material incluido" titulo={"Tu kit de\nproductos"} oscuro />
          <View style={{ backgroundColor: ACENTO, borderRadius: 14, paddingVertical: 9, paddingHorizontal: 14, alignItems: "flex-end" }}>
            <Text style={{ fontFamily: "Mono", fontSize: 7, letterSpacing: 1.6, color: NEGRO, textTransform: "uppercase" }}>
              Valorado en
            </Text>
            <Text style={{ fontFamily: "Display", fontSize: 26, color: NEGRO, lineHeight: 1 }}>{euros(VALOR_KIT)}</Text>
          </View>
        </View>

        <PdfImage src={jpg(r.kit)} style={{ width: anchoKit, height: anchoKit / 1.4, marginTop: 16, borderRadius: 16 }} />

        <Text style={{ fontSize: 11.5, marginTop: 14, color: "#d4d4d8" }}>
          Cada alumno recibe un <Text style={{ fontWeight: 700, color: BLANCO }}>kit de productos de Proton, EZ, Hype y Radiant</Text>:
          trabajas con él durante el seminario y te lo llevas a casa.
        </Text>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 16 }}>
          <View style={{ flex: 1, borderWidth: 0.8, borderColor: "#3f3f46", borderRadius: 12, padding: 13 }}>
            <Text style={[s.etiqueta, { color: ACENTO }]}>Tú solo traes</Text>
            <Text style={{ fontFamily: "Display", fontSize: 15, marginTop: 5, textTransform: "uppercase", color: BLANCO }}>Tu máquina</Text>
            <Text style={{ fontSize: 9, marginTop: 4, color: GRIS_CLARO }}>
              Del resto nos encargamos nosotros, también de la piel sintética para la práctica.
            </Text>
          </View>
          <View style={{ flex: 1, backgroundColor: NEGRO_2, borderRadius: 12, padding: 13 }}>
            <Text style={[s.etiqueta, { color: ACENTO }]}>Regalo</Text>
            <Text style={{ fontFamily: "Display", fontSize: 15, marginTop: 5, textTransform: "uppercase", color: BLANCO }}>
              1 mes gratis de Inkprep
            </Text>
            <Text style={{ fontSize: 9, marginTop: 4, color: GRIS_CLARO }}>
              La app para tatuadores. En el seminario te daremos tu código personal.
            </Text>
          </View>
        </View>

        <Link
          src={enlaceDudas}
          style={{
            marginTop: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderRadius: 999,
            backgroundColor: CLARO,
            paddingVertical: 10,
            paddingLeft: 18,
            paddingRight: 10,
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
      </View>
      <Pie oscuro texto={pie} />
    </Page>
  );
}

// ───────────── PDF 1 · Plaza pre-reservada ─────────────

function PreReservada({ nombre, fechas, enlaceDudas, r }: DatosPdf & { r: Recursos }) {
  const pie = "Plaza pre-reservada";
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
        <View style={{ paddingHorizontal: MARGEN, paddingTop: MARGEN }}>
          <View style={{ flexDirection: "row", gap: 18 }}>
            <PdfImage src={jpg(r.fede)} style={{ width: 160, height: 180, borderRadius: 14, objectFit: "cover" }} />
            <View style={{ flex: 1, justifyContent: "space-between" }}>
              <View>
                <Titulo pre="Siguiente paso" titulo={"Fede está\nrevisando\ntu trabajo"} />
                <Text style={{ marginTop: 10, fontSize: 10.5, color: "#3f3f46" }}>
                  Mira tu portfolio personalmente para conocer tu nivel y preparar el mejor seminario posible para ti y
                  para tu grupo.
                </Text>
              </View>
              <View style={{ flexDirection: "row", gap: 14 }}>
                {[
                  ["+20", "años tatuando"],
                  ["+20", "premios internac."],
                  ["Jurado", "en convenciones"],
                ].map(([d, t]) => (
                  <View key={t}>
                    <Text style={{ fontFamily: "Display", fontSize: 17, color: ACENTO }}>{d}</Text>
                    <Text style={{ fontSize: 7.5, color: GRIS }}>{t}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          <View
            style={{
              marginTop: 14,
              backgroundColor: NEGRO,
              borderRadius: 14,
              paddingVertical: 14,
              paddingHorizontal: 18,
              flexDirection: "row",
              alignItems: "center",
              gap: 16,
            }}
          >
            <View style={{ borderRightWidth: 0.8, borderRightColor: "#3f3f46", paddingRight: 16 }}>
              <Text style={{ fontFamily: "Mono", fontSize: 7, letterSpacing: 1.6, color: GRIS_CLARO, textTransform: "uppercase" }}>
                Máximo
              </Text>
              <Text style={{ fontFamily: "Display", fontSize: 30, color: ACENTO, lineHeight: 1 }}>24 H</Text>
            </View>
            <Text style={{ flex: 1, fontSize: 11, color: CLARO }}>
              En un máximo de 24 horas <Text style={{ fontWeight: 700, color: BLANCO }}>te escribimos por WhatsApp</Text> para
              decirte si has entrado. Si es que sí, te llegará un email con cómo confirmar tu plaza.
            </Text>
          </View>

          <View style={{ marginTop: 18 }}>
            <Dinamica r={r} />
          </View>

          <View wrap={false} style={{ marginTop: 14 }}>
            <Text style={s.marca}>Trabajos de Fede</Text>
            <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
              {[r.mini01, r.mini02, r.mini03, r.mini07].map((img, i) => (
                <PdfImage key={i} src={jpg(img)} style={{ flex: 1, height: 84, borderRadius: 10, objectFit: "cover" }} />
              ))}
            </View>
          </View>
        </View>
        <Pie texto={pie} />
      </Page>

      <PaginaKit r={r} enlaceDudas={enlaceDudas} pie={pie} />
    </Document>
  );
}

// ───────────── PDF 2 · Plaza confirmada ─────────────

function Confirmada({ nombre, fechas, enlaceDudas, limiteReserva, r }: DatosPdfConfirmada & { r: Recursos }) {
  const pie = "Plaza confirmada";
  const lugar = SEMINARIO.direccion ?? "Dos Hermanas (Sevilla) · ubicación exacta por WhatsApp";
  const pasos = [
    {
      cuando: "Hoy",
      titulo: `Reserva de ${euros(SEMINARIO.reserva)} por Bizum`,
      texto: `Antes del ${limiteReserva}. Si en ${SEMINARIO.diasReserva} días no la recibimos, la plaza se libera.`,
    },
    { cuando: "Al llegar", titulo: `${euros(SEMINARIO.restoAlLlegar)} en persona`, texto: "El resto de la tarifa se paga el primer día del seminario." },
    { cuando: "Si cancelas", titulo: `Te devolvemos ${euros(SEMINARIO.devolucionCancelacion)}`, texto: "El 50 % de la reserva." },
  ];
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
          ["Dirección", lugar],
          ["Tarifa", euros(SEMINARIO.tarifa)],
        ]}
      />

      <Page size="A4" style={s.pagina}>
        <View style={{ paddingHorizontal: MARGEN, paddingTop: MARGEN }}>
          <Titulo pre={`Tienes ${SEMINARIO.diasReserva} días`} titulo="Reserva tu plaza" />

          {/* Tarjeta de pago */}
          <View style={{ marginTop: 16, backgroundColor: NEGRO, borderRadius: 18, overflow: "hidden", flexDirection: "row" }}>
            <View style={{ flex: 1, padding: 18 }}>
              <Text style={[s.etiqueta, { color: GRIS_CLARO }]}>Bizum al número</Text>
              <Text style={{ fontFamily: "Display", fontSize: 28, color: BLANCO, marginTop: 4, letterSpacing: 1, lineHeight: 1.15 }}>{SEMINARIO.bizum}</Text>
              <Text style={[s.etiqueta, { color: GRIS_CLARO, marginTop: 10 }]}>Concepto</Text>
              <Text style={{ fontSize: 13, fontWeight: 700, color: BLANCO, marginTop: 2 }}>{SEMINARIO.conceptoBizum(nombre)}</Text>
              <Text style={[s.etiqueta, { color: GRIS_CLARO, marginTop: 10 }]}>Antes del</Text>
              <Text style={{ fontSize: 13, fontWeight: 700, color: ACENTO, marginTop: 2 }}>{limiteReserva}</Text>
            </View>
            <View style={{ width: 165, backgroundColor: ACENTO, padding: 22, justifyContent: "space-between" }}>
              <Text style={{ fontFamily: "Mono", fontSize: 7, letterSpacing: 1.6, color: NEGRO, textTransform: "uppercase" }}>Reserva</Text>
              <Text style={{ fontFamily: "Display", fontSize: 36, color: NEGRO, lineHeight: 1 }}>{euros(SEMINARIO.reserva)}</Text>
              <Text style={{ fontSize: 8.5, color: NEGRO }}>de {euros(SEMINARIO.tarifa)} en total</Text>
            </View>
          </View>

          {/* Pasos del pago */}
          <View style={{ marginTop: 10 }}>
            {pasos.map((p, i) => (
              <View
                key={p.cuando}
                style={{
                  flexDirection: "row",
                  paddingVertical: 7,
                  borderBottomWidth: i < pasos.length - 1 ? 0.6 : 0,
                  borderBottomColor: "#e4e4e7",
                }}
              >
                <View style={{ width: 92 }}>
                  <Text style={[s.etiqueta, { color: ACENTO }]}>{p.cuando}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: 700, fontSize: 11 }}>{p.titulo}</Text>
                  <Text style={{ fontSize: 9.5, color: "#52525b" }}>{p.texto}</Text>
                </View>
              </View>
            ))}
          </View>

          <View style={{ marginTop: 16 }}>
            <Dinamica r={r} />
          </View>
        </View>
        <Pie texto={pie} />
      </Page>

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
