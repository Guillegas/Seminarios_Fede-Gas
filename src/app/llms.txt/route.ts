import { edicionActual } from "@/lib/plazas";

// Resumen para buscadores e IA. La fecha sale del finde marcado como actual en el panel.
export async function GET() {
  const ed = await edicionActual();
  return new Response(texto(ed), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

const texto = (ed: { texto: string }) => `# Fede Gas · Seminario de tatuaje a color

> Seminario presencial y privado de tatuaje a color (realismo y neotradicional) impartido por el tatuador Fede Gas en su estudio de Dos Hermanas (Sevilla, España). Dirigido a tatuadores profesionales que ya trabajan y quieren mejorar su técnica de color.

## Sobre Fede Gas

- Más de 20 años tatuando.
- Más de 20 premios internacionales.
- Jurado en convenciones de tatuaje.
- Ya ha impartido seminarios anteriores a decenas de tatuadores.

## Datos clave

- Formato: fin de semana intensivo (2 días), presencial.
- Grupos: 5 personas como máximo, formados por nivel a partir del portfolio.
- Fecha: ${ed.texto}. Solo 5 plazas; al enviar la solicitud se pre-reserva plaza mientras Fede revisa el portfolio, y se responde por WhatsApp en menos de 24 horas.
- Lugar: estudio de Fede Gas en Dos Hermanas, Sevilla (España).
- Idioma: español.
- Admisión: por solicitud online. Se revisa el Instagram o portfolio de cada solicitante.
- Precio: no es público; se comunica de forma personal al revisar la solicitud. Solicitar información no compromete a nada.
- Instagram: https://www.instagram.com/fede_gas_tattoo/

## Contenido

1. Color: saturación, mezclas, transiciones y cómo meter el color para que cure bien y se mantenga con los años.
2. Máquina y aguja: configuración, voltajes, agrupaciones, ángulo y profundidad.
3. Diseño y lectura: contraste, composición y adaptación a la anatomía para que la pieza se lea a distancia.
4. Proceso: preparación, orden de trabajo, ritmo, manejo de la piel y acabados.
5. Fotografía y set: luz, encuadre y montaje para fotografiar los trabajos con color fiel.

Se centra en el aspecto más técnico del tatuaje: lo que solo se consigue con un tatuador con experiencia al lado, no con un tutorial. No hay temario cerrado; el peso de cada bloque se ajusta a cada alumno.

## Para quién es

- Tatuadores en activo con portfolio propio que quieren dar un paso más en el color.
- No está pensado para personas que aún no tatúan.

## Páginas

- [Página principal y solicitud de información](/)
- [Política de privacidad](/privacidad)
`;
