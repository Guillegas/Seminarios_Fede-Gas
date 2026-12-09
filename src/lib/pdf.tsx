import "server-only";
import { Document, Link, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { INSTAGRAM_URL, SITE_URL } from "@/lib/site";

// PDF personalizado que se adjunta al email de confirmación.
// BORRADOR: el contenido definitivo (programa, horarios, qué traer…) se trabajará más adelante.

export type DatosPdf = {
  nombre: string;
  /** Fechas del fin de semana con plaza pre-reservada; null si va a lista de espera */
  fechas: string | null;
  enlaceDudas: string;
};

const NEGRO = "#09090b";
const ACENTO = "#ff5a1f";
const GRIS = "#71717a";
const CLARO = "#f4f4f5";

const s = StyleSheet.create({
  page: { backgroundColor: "#ffffff", color: NEGRO, fontFamily: "Helvetica", fontSize: 10.5, lineHeight: 1.45 },
  cabecera: { backgroundColor: NEGRO, color: CLARO, paddingHorizontal: 48, paddingTop: 40, paddingBottom: 28 },
  marca: { fontSize: 9, letterSpacing: 2, color: ACENTO, fontFamily: "Helvetica-Bold" },
  titulo: { fontSize: 30, fontFamily: "Helvetica-Bold", marginTop: 14, lineHeight: 1.05, textTransform: "uppercase" },
  subtitulo: { fontSize: 11, color: "#a1a1aa", marginTop: 10 },
  cuerpo: { paddingHorizontal: 48, paddingTop: 24, paddingBottom: 56 },
  saludo: { fontSize: 13, fontFamily: "Helvetica-Bold" },
  caja: { backgroundColor: CLARO, borderRadius: 8, padding: 16, marginTop: 16 },
  etiqueta: { fontSize: 8, letterSpacing: 1.5, color: GRIS, fontFamily: "Helvetica-Bold", textTransform: "uppercase" },
  destacado: { fontSize: 15, fontFamily: "Helvetica-Bold", marginTop: 4 },
  h2: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 6,
    color: NEGRO,
  },
  punto: { flexDirection: "row", marginTop: 3 },
  vineta: { width: 18, color: ACENTO, fontFamily: "Helvetica-Bold" },
  texto: { flex: 1 },
  enlace: { color: ACENTO, textDecoration: "none", fontFamily: "Helvetica-Bold" },
  pie: {
    position: "absolute",
    bottom: 28,
    left: 48,
    right: 48,
    fontSize: 8,
    color: GRIS,
    flexDirection: "row",
    justifyContent: "space-between",
  },
});

function Lista({ items }: { items: string[] }) {
  return (
    <View>
      {items.map((t) => (
        <View key={t} style={s.punto}>
          <Text style={s.vineta}>—</Text>
          <Text style={s.texto}>{t}</Text>
        </View>
      ))}
    </View>
  );
}

function Documento({ nombre, fechas, enlaceDudas }: DatosPdf) {
  const nombrePila = nombre.trim().split(/\s+/)[0];
  const web = SITE_URL.replace(/^https?:\/\//, "");
  return (
    <Document title={`Seminario Fede Gas · ${nombre}`} author="Fede Gas" language="es">
      <Page size="A4" style={s.page}>
        <View style={s.cabecera}>
          <Text style={s.marca}>FEDE GAS · SEMINARIO DE TATUAJE A COLOR</Text>
          <Text style={s.titulo}>Tu seminario,{"\n"}en detalle</Text>
          <Text style={s.subtitulo}>Documento preparado para {nombre}</Text>
        </View>

        <View style={s.cuerpo}>
          <Text style={s.saludo}>Hola, {nombrePila}:</Text>
          <Text style={{ marginTop: 6 }}>
            Gracias por tu solicitud. Aquí tienes todo lo que necesitas saber sobre el seminario. Fede revisará tu
            portfolio personalmente para preparar el contenido según tu nivel.
          </Text>

          <View style={s.caja}>
            {fechas ? (
              <>
                <Text style={s.etiqueta}>Tu plaza pre-reservada</Text>
                <Text style={s.destacado}>{fechas}</Text>
                <Text style={{ marginTop: 4, color: GRIS }}>
                  La plaza queda confirmada cuando revisemos tu solicitud y te escribamos.
                </Text>
              </>
            ) : (
              <>
                <Text style={s.etiqueta}>Lista de espera</Text>
                <Text style={s.destacado}>Las plazas de este fin de semana están cubiertas</Text>
                <Text style={{ marginTop: 4, color: GRIS }}>
                  Tu solicitud está guardada. Te avisaremos por email en cuanto se libere una plaza o abramos un nuevo
                  fin de semana.
                </Text>
              </>
            )}
          </View>

          <Text style={s.h2}>Formato</Text>
          <Lista
            items={[
              "Seminario presencial de fin de semana: dos días intensivos.",
              "Grupos de 5 tatuadores, formados por nivel a partir de vuestros portfolios.",
              "Estudio de Fede Gas en Dos Hermanas (Sevilla).",
            ]}
          />

          <Text style={s.h2}>Qué vamos a trabajar</Text>
          <Lista
            items={[
              "Color: paleta, saturación, contraste y cómo conseguir que el color dure.",
              "Máquina y aguja: configuración, elección de agujas y técnica de aplicación.",
              "Diseño y lectura: composición pensada para la piel y legible a distancia.",
              "Proceso completo: de la referencia al tatuaje terminado, en directo.",
              "Fotografía y set: cómo fotografiar tu trabajo para que se vea como es.",
            ]}
          />

          <Text style={s.h2}>Próximos pasos</Text>
          <Lista
            items={[
              "Revisamos tu solicitud y tu portfolio.",
              "Te escribimos por email para confirmar tu plaza y darte los detalles finales.",
              "Si tienes cualquier duda antes, escríbenos desde tu enlace personal (abajo).",
            ]}
          />

          <Text style={s.h2}>¿Dudas?</Text>
          <Text>
            Los emails que te enviamos no admiten respuesta. Escríbenos aquí y te contestaremos lo antes posible:
          </Text>
          <Link src={enlaceDudas} style={[s.enlace, { marginTop: 4 }]}>
            {web}/dudas
          </Link>
        </View>

        <View style={s.pie} fixed>
          <Link src={SITE_URL} style={{ color: GRIS, textDecoration: "none" }}>
            {web}
          </Link>
          <Link src={INSTAGRAM_URL} style={{ color: GRIS, textDecoration: "none" }}>
            @fede_gas_tattoo
          </Link>
        </View>
      </Page>
    </Document>
  );
}

export function generarPdf(datos: DatosPdf) {
  return renderToBuffer(<Documento {...datos} />);
}
