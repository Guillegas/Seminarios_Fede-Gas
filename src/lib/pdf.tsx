import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Document, Image as PdfImage, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { INSTAGRAM_URL, SEMINARIO, SITE_URL, euros } from "@/lib/site";

// PDF personalizados que se adjuntan a los emails:
// 1. Plaza pre-reservada: llega a todos los que envían la solicitud.
// 2. Plaza confirmada: lo envía Fede desde el panel cuando acepta a alguien (pago de la reserva).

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

const NEGRO = "#09090b";
const ACENTO = "#ff5a1f";
const GRIS = "#71717a";
const CLARO = "#f4f4f5";

const s = StyleSheet.create({
  page: { backgroundColor: "#ffffff", color: NEGRO, fontFamily: "Helvetica", fontSize: 10.5, lineHeight: 1.45, paddingBottom: 64 },
  cabecera: { backgroundColor: NEGRO, color: CLARO, paddingHorizontal: 48, paddingTop: 40, paddingBottom: 28 },
  marca: { fontSize: 9, letterSpacing: 2, color: ACENTO, fontFamily: "Helvetica-Bold" },
  titulo: { fontSize: 30, fontFamily: "Helvetica-Bold", marginTop: 14, lineHeight: 1.05, textTransform: "uppercase" },
  subtitulo: { fontSize: 11, color: "#a1a1aa", marginTop: 10 },
  cuerpo: { paddingHorizontal: 48, paddingTop: 24 },
  saludo: { fontSize: 13, fontFamily: "Helvetica-Bold" },
  caja: { backgroundColor: CLARO, borderRadius: 8, padding: 16, marginTop: 16 },
  cajaAcento: { borderLeftWidth: 3, borderLeftColor: ACENTO, paddingLeft: 14, marginTop: 16 },
  fila: { flexDirection: "row", paddingVertical: 5, borderBottomWidth: 0.5, borderBottomColor: "#d4d4d8" },
  filaUltima: { flexDirection: "row", paddingVertical: 5 },
  filaEtiqueta: { width: 92, fontSize: 8, letterSpacing: 1.2, color: GRIS, fontFamily: "Helvetica-Bold", textTransform: "uppercase", paddingTop: 2 },
  filaValor: { flex: 1, fontFamily: "Helvetica-Bold" },
  etiqueta: { fontSize: 8, letterSpacing: 1.5, color: GRIS, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  h2: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 20,
    marginBottom: 6,
    color: NEGRO,
  },
  dia: { flexDirection: "row", marginTop: 8 },
  diaNum: { width: 54, fontFamily: "Helvetica-Bold", color: ACENTO, fontSize: 9, letterSpacing: 1, paddingTop: 1.5 },
  diaTitulo: { fontFamily: "Helvetica-Bold" },
  punto: { flexDirection: "row", marginTop: 3 },
  vineta: { width: 18, color: ACENTO, fontFamily: "Helvetica-Bold" },
  texto: { flex: 1 },
  negrita: { fontFamily: "Helvetica-Bold" },
  logos: { flexDirection: "row", alignItems: "center", gap: 26, marginTop: 12, flexWrap: "wrap" },
  enlace: { color: ACENTO, textDecoration: "none", fontFamily: "Helvetica-Bold" },
  pie: {
    position: "absolute",
    bottom: 24,
    left: 48,
    right: 48,
    fontSize: 8,
    color: GRIS,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

const nombrePila = (n: string) => n.trim().split(/\s+/)[0];
const web = () => SITE_URL.replace(/^https?:\/\//, "");

// Logos de las marcas del kit (se leen una vez por instancia)
let logos: Promise<{ ez: Buffer; proton: Buffer; radiant: Buffer }> | null = null;
function cargarLogos() {
  const leer = (f: string) => readFile(join(process.cwd(), "src/assets/marcas", f));
  logos ??= Promise.all([leer("ez.png"), leer("proton.png"), leer("radiant.png")]).then(([ez, proton, radiant]) => ({
    ez,
    proton,
    radiant,
  }));
  return logos;
}
type Logos = Awaited<ReturnType<typeof cargarLogos>>;

function Lista({ items }: { items: React.ReactNode[] }) {
  return (
    <View>
      {items.map((t, i) => (
        <View key={i} style={s.punto} wrap={false}>
          <Text style={s.vineta}>—</Text>
          <Text style={s.texto}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function Ficha({ filas }: { filas: [string, string][] }) {
  return (
    <View style={s.caja} wrap={false}>
      {filas.map(([k, v], i) => (
        <View key={k} style={i === filas.length - 1 ? s.filaUltima : s.fila}>
          <Text style={s.filaEtiqueta}>{k}</Text>
          <Text style={s.filaValor}>{v}</Text>
        </View>
      ))}
    </View>
  );
}

function Cabecera({ titulo, nombre }: { titulo: string; nombre: string }) {
  return (
    <View style={s.cabecera}>
      <Text style={s.marca}>FEDE GAS · SEMINARIO DE TATUAJE A COLOR</Text>
      <Text style={s.titulo}>{titulo}</Text>
      <Text style={s.subtitulo}>Documento preparado para {nombre}</Text>
    </View>
  );
}

function Dinamica() {
  return (
    <View wrap={false}>
      <Text style={s.h2}>Dinámica de los dos días</Text>
      <View style={s.dia}>
        <Text style={s.diaNum}>DÍA 1</Text>
        <View style={s.texto}>
          <Text style={s.diaTitulo}>Teoría del color, a fondo</Text>
          <Text>Paleta cromática, fusión de colores, voltajes, agujas, calcos y materiales.</Text>
        </View>
      </View>
      <View style={s.dia}>
        <Text style={s.diaNum}>DÍA 2</Text>
        <View style={s.texto}>
          <Text style={s.diaTitulo}>Retrato a color en piel sintética</Text>
          <Text>
            Práctica completamente guiada y con asistencia en todo momento. Fede estará mano a mano contigo para que
            mejores tu nivel todo lo posible.
          </Text>
        </View>
      </View>
    </View>
  );
}

function Material({ logos }: { logos: Logos }) {
  return (
    <>
      <View wrap={false}>
        <Text style={s.h2}>Qué tienes que traer</Text>
        <Lista items={[<Text key="m"><Text style={s.negrita}>Tu máquina.</Text> Del resto nos encargamos nosotros.</Text>]} />
      </View>

      <View wrap={false}>
        <Text style={s.h2}>Qué ponemos nosotros</Text>
        <Lista
          items={[
            "Kit de Proton.",
            "Agujas de EZ.",
            "Tintas Hype y Radiant.",
            "Piel sintética para la práctica guiada.",
          ]}
        />
        <View style={s.cajaAcento}>
          <Text style={s.negrita}>Y te llevas a casa un kit de productos de estas marcas.</Text>
          <View style={s.logos}>
            <PdfImage src={{ data: logos.proton, format: "png" }} style={{ height: 30 }} />
            <PdfImage src={{ data: logos.ez, format: "png" }} style={{ height: 26 }} />
            <PdfImage src={{ data: logos.radiant, format: "png" }} style={{ height: 28 }} />
            <Text style={{ fontFamily: "Helvetica-Bold", fontSize: 16, letterSpacing: 1 }}>HYPE</Text>
          </View>
        </View>
      </View>

      <View style={s.caja} wrap={false}>
        <Text style={s.etiqueta}>Regalo</Text>
        <Text style={{ marginTop: 4 }}>
          <Text style={s.negrita}>1 mes gratis de Inkprep</Text>, la app para tatuadores. En el seminario te daremos tu
          código personal.
        </Text>
      </View>
    </>
  );
}

function Dudas({ enlaceDudas }: { enlaceDudas: string }) {
  return (
    <View wrap={false}>
      <Text style={s.h2}>¿Dudas?</Text>
      <Text>Los emails que te enviamos no admiten respuesta. Escríbenos aquí y te contestaremos lo antes posible:</Text>
      <Link src={enlaceDudas} style={[s.enlace, { marginTop: 4 }]}>
        {web()}/dudas
      </Link>
    </View>
  );
}

function Pie() {
  return (
    <View style={s.pie} fixed>
      <Link src={SITE_URL} style={{ color: GRIS, textDecoration: "none" }}>
        {web()}
      </Link>
      <Link src={INSTAGRAM_URL} style={{ color: GRIS, textDecoration: "none" }}>
        @fede_gas_tattoo
      </Link>
    </View>
  );
}

/** PDF 1 · Plaza pre-reservada (a todos los que solicitan) */
function PreReservada({ nombre, fechas, enlaceDudas, logos }: DatosPdf & { logos: Logos }) {
  return (
    <Document title={`Seminario Fede Gas · ${nombre}`} author="Fede Gas" language="es">
      <Page size="A4" style={s.page}>
        <Cabecera titulo={"Plaza\npre-reservada"} nombre={nombre} />

        <View style={s.cuerpo}>
          <Text style={s.saludo}>Hola, {nombrePila(nombre)}:</Text>
          <Text style={{ marginTop: 6 }}>
            Gracias por tu solicitud. Te hemos guardado una plaza en el seminario de tatuaje a color de Fede Gas: dos
            días en su estudio, en un grupo reducido de 5 tatuadores, para trabajar la técnica que solo se aprende con
            alguien con experiencia a tu lado.
          </Text>

          <Ficha
            filas={[
              ["Fecha", fechas],
              ["Horario", SEMINARIO.horario],
              ["Lugar", "Estudio de Fede Gas · Dos Hermanas (Sevilla)"],
              ["Tarifa", euros(SEMINARIO.tarifa)],
            ]}
          />

          <View style={s.cajaAcento} wrap={false}>
            <Text style={s.negrita}>Fede está revisando tu trabajo</Text>
            <Text style={{ marginTop: 3 }}>
              Mira tu portfolio personalmente para conocer tu nivel y preparar el mejor seminario posible para ti y
              para tu grupo. <Text style={s.negrita}>En un máximo de 24 horas te escribiremos por WhatsApp</Text> para
              decirte si has entrado.
            </Text>
          </View>

          <Dinamica />
          <Material logos={logos} />
          <Dudas enlaceDudas={enlaceDudas} />
        </View>

        <Pie />
      </Page>
    </Document>
  );
}

/** PDF 2 · Plaza confirmada (lo envía Fede desde el panel) */
function Confirmada({ nombre, fechas, enlaceDudas, limiteReserva, logos }: DatosPdfConfirmada & { logos: Logos }) {
  const lugar = SEMINARIO.direccion
    ? `Estudio de Fede Gas · ${SEMINARIO.direccion}`
    : "Estudio de Fede Gas · Dos Hermanas (Sevilla). Te enviaremos la ubicación exacta por WhatsApp.";
  return (
    <Document title={`Plaza confirmada · Seminario Fede Gas · ${nombre}`} author="Fede Gas" language="es">
      <Page size="A4" style={s.page}>
        <Cabecera titulo={"Plaza\nconfirmada"} nombre={nombre} />

        <View style={s.cuerpo}>
          <Text style={s.saludo}>¡Enhorabuena, {nombrePila(nombre)}!</Text>
          <Text style={{ marginTop: 6 }}>
            Fede ha revisado tu trabajo y tienes plaza en el seminario. Para asegurarla solo falta la reserva: aquí
            tienes cómo hacerla y todos los detalles.
          </Text>

          <Ficha
            filas={[
              ["Fecha", fechas],
              ["Horario", SEMINARIO.horario],
              ["Lugar", lugar],
              ["Tarifa", euros(SEMINARIO.tarifa)],
            ]}
          />

          <View wrap={false}>
            <Text style={s.h2}>Reserva tu plaza</Text>
            <View style={s.caja}>
              <Text style={s.etiqueta}>Reserva por Bizum · {euros(SEMINARIO.reserva)}</Text>
              <View style={{ flexDirection: "row", marginTop: 8 }}>
                <Text style={s.filaEtiqueta}>Número</Text>
                <Text style={[s.filaValor, { fontSize: 15 }]}>{SEMINARIO.bizum}</Text>
              </View>
              <View style={{ flexDirection: "row", marginTop: 4 }}>
                <Text style={s.filaEtiqueta}>Concepto</Text>
                <Text style={s.filaValor}>{SEMINARIO.conceptoBizum(nombre)}</Text>
              </View>
              <View style={{ flexDirection: "row", marginTop: 4 }}>
                <Text style={s.filaEtiqueta}>Antes del</Text>
                <Text style={s.filaValor}>{limiteReserva}</Text>
              </View>
            </View>
            <View style={{ marginTop: 10 }}>
              <Lista
                items={[
                  <Text key="r">
                    Tu plaza queda guardada <Text style={s.negrita}>{SEMINARIO.diasReserva} días</Text>. Si en ese plazo
                    no recibimos la reserva, la plaza se libera.
                  </Text>,
                  <Text key="l">
                    Los <Text style={s.negrita}>{euros(SEMINARIO.restoAlLlegar)}</Text> restantes se pagan en persona al
                    llegar al seminario.
                  </Text>,
                  <Text key="c">
                    Si cancelas, te devolvemos el 50 % de la reserva (
                    <Text style={s.negrita}>{euros(SEMINARIO.devolucionCancelacion)}</Text>).
                  </Text>,
                ]}
              />
            </View>
          </View>

          <Dinamica />
          <Material logos={logos} />
          <Dudas enlaceDudas={enlaceDudas} />
        </View>

        <Pie />
      </Page>
    </Document>
  );
}

export async function generarPdf(datos: DatosPdf) {
  return renderToBuffer(<PreReservada {...datos} logos={await cargarLogos()} />);
}

export async function generarPdfConfirmada(datos: DatosPdfConfirmada) {
  return renderToBuffer(<Confirmada {...datos} logos={await cargarLogos()} />);
}
