import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { edicionActual } from "@/lib/plazas";

// Imagen que se ve al compartir el enlace en WhatsApp, Instagram, X…
export const alt = "Seminario de tatuaje a color con Fede Gas en Sevilla";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const ed = await edicionActual();
  const foto = await readFile(join(process.cwd(), "public/fede.jpg"));
  const src = `data:image/jpeg;base64,${foto.toString("base64")}`;

  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#09090b", color: "#fafafa" }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 630,
            padding: "60px 56px",
          }}
        >
          <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#ff5a1f" }}>
            DOS HERMANAS · SEVILLA
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 64, lineHeight: 1.02, fontWeight: 700 }}>Seminario de</div>
            <div style={{ fontSize: 64, lineHeight: 1.02, fontWeight: 700 }}>tatuaje a color</div>
            <div style={{ fontSize: 26, marginTop: 24, color: "#a1a1aa" }}>
              Realismo y neotradicional con Fede Gas
            </div>
          </div>
          <div style={{ display: "flex", gap: 16, fontSize: 22 }}>
            <div style={{ display: "flex", background: "#ff5a1f", color: "#09090b", padding: "10px 18px" }}>
              Grupos de 5
            </div>
            <div style={{ display: "flex", border: "2px solid #ff5a1f", color: "#ff5a1f", padding: "8px 18px" }}>
              {ed.corto}
            </div>
          </div>
        </div>
        <img src={src} width={570} height={630} alt="" style={{ objectFit: "cover", objectPosition: "50% 30%" }} />
      </div>
    ),
    size,
  );
}
