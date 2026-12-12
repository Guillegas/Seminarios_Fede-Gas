// Genera src/assets/pdf/kit.jpg: maletín profesional abierto con el kit del seminario
// (máquina, cartuchos de agujas EZ, tintas Radiant y Hype, kit Proton), iluminado desde dentro.
// Uso: npx tsx scripts/ilustracion-kit.tsx
import { execFileSync } from "node:child_process";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

const raiz = join(__dirname, "..");
const logo = (f: string) => `data:image/png;base64,${readFileSync(join(raiz, "src/assets/marcas", f)).toString("base64")}`;

const W = 1600;
const H = 1000;
const NARANJA = "#ff5a1f";

// ── Utilidades ──
const f = (n: number) => n.toFixed(1);

/** Bote de tinta visto de frente, con sombreado cilíndrico y etiqueta */
function bote(x: number, yTop: number, ancho: number, alto: number, color: string, marca: "radiant" | "hype", i: number) {
  const id = `b${i}`;
  const tapaAlto = 44;
  const cuelloAlto = 14;
  const cuerpoY = yTop + tapaAlto + cuelloAlto;
  const cuerpoAlto = alto - tapaAlto - cuelloAlto;
  const etiquetaY = cuerpoY + cuerpoAlto * 0.1;
  const etiquetaAlto = cuerpoAlto * 0.34;
  const contenidoEtiqueta =
    marca === "radiant"
      ? `<image href="${logo("radiant.png")}" x="${f(x + 6)}" y="${f(etiquetaY + etiquetaAlto * 0.18)}" width="${f(ancho - 12)}" height="${f(etiquetaAlto * 0.5)}" preserveAspectRatio="xMidYMid meet"/>`
      : `<text x="${f(x + ancho / 2)}" y="${f(etiquetaY + etiquetaAlto * 0.56)}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="900" font-size="${f(ancho * 0.27)}" letter-spacing="1" fill="#09090b">HYPE</text>`;
  return `
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity="0.55"/>
      <stop offset="0.22" stop-color="#fff" stop-opacity="0.28"/>
      <stop offset="0.34" stop-color="#fff" stop-opacity="0.05"/>
      <stop offset="0.75" stop-color="#000" stop-opacity="0.15"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.6"/>
    </linearGradient>
  </defs>
  <g>
    <!-- tapa con estrías -->
    <rect x="${f(x + ancho * 0.18)}" y="${f(yTop)}" width="${f(ancho * 0.64)}" height="${tapaAlto}" rx="6" fill="#18181b"/>
    ${Array.from({ length: 7 }, (_, k) => `<rect x="${f(x + ancho * 0.22 + k * ancho * 0.08)}" y="${f(yTop + 4)}" width="2" height="${tapaAlto - 8}" fill="#3f3f46"/>`).join("")}
    <rect x="${f(x + ancho * 0.18)}" y="${f(yTop)}" width="${f(ancho * 0.64)}" height="${tapaAlto}" rx="6" fill="url(#${id})"/>
    <rect x="${f(x + ancho * 0.3)}" y="${f(yTop + tapaAlto)}" width="${f(ancho * 0.4)}" height="${cuelloAlto}" fill="#27272a"/>
    <!-- cuerpo -->
    <rect x="${f(x)}" y="${f(cuerpoY)}" width="${ancho}" height="${f(cuerpoAlto)}" rx="12" fill="${color}"/>
    <rect x="${f(x)}" y="${f(cuerpoY)}" width="${ancho}" height="${f(cuerpoAlto)}" rx="12" fill="url(#${id})"/>
    <!-- etiqueta -->
    <rect x="${f(x)}" y="${f(etiquetaY)}" width="${ancho}" height="${f(etiquetaAlto)}" fill="#fafafa"/>
    ${contenidoEtiqueta}
    <rect x="${f(x)}" y="${f(etiquetaY + etiquetaAlto - 10)}" width="${ancho}" height="6" fill="${color}"/>
    <rect x="${f(x)}" y="${f(etiquetaY)}" width="${ancho}" height="${f(etiquetaAlto)}" fill="url(#${id})" opacity="0.7"/>
  </g>`;
}

/** Cartucho de aguja vertical (cuerpo translúcido, anillo de color y aguja) */
function cartucho(cx: number, yTop: number, color: string) {
  const w = 30;
  const h = 92;
  return `
  <g>
    <rect x="${f(cx - w / 2 - 6)}" y="${f(yTop - 6)}" width="${w + 12}" height="${h + 34}" rx="10" fill="#0b0b0d"/>
    <rect x="${f(cx - w / 2)}" y="${f(yTop)}" width="${w}" height="${h}" rx="7" fill="#d4d4d8" opacity="0.28" stroke="#e4e4e7" stroke-opacity="0.7" stroke-width="1.5"/>
    <rect x="${f(cx - w / 2)}" y="${f(yTop)}" width="${w}" height="16" rx="5" fill="${color}"/>
    <rect x="${f(cx - 3)}" y="${f(yTop + 18)}" width="6" height="${h - 24}" fill="#a1a1aa" opacity="0.8"/>
    <rect x="${f(cx - w / 2 + 4)}" y="${f(yTop + 20)}" width="5" height="${h - 30}" rx="2" fill="#fff" opacity="0.45"/>
    <polygon points="${f(cx - 7)},${f(yTop + h)} ${f(cx + 7)},${f(yTop + h)} ${f(cx + 2)},${f(yTop + h + 14)} ${f(cx - 2)},${f(yTop + h + 14)}" fill="#a1a1aa"/>
    <rect x="${f(cx - 0.8)}" y="${f(yTop + h + 14)}" width="1.6" height="12" fill="#f4f4f5"/>
  </g>`;
}

// ── Escena ──
const cartuchos = ["#ff5a1f", "#22c55e", "#3b82f6", "#facc15", "#e11d48", "#a855f7", "#14b8a6", "#ff5a1f", "#22c55e"]
  .map((c, i) => cartucho(560 + i * 60, 356, c))
  .join("");

const botes = [
  ["#dc2626", "radiant"],
  ["#f97316", "hype"],
  ["#facc15", "radiant"],
  ["#16a34a", "hype"],
  ["#2563eb", "radiant"],
  ["#c026d3", "hype"],
] as const;
const botesSvg = botes.map(([c, m], i) => bote(372 + i * 92, 456 + (i % 2) * 8, 80, 250, c, m, i)).join("");

const chispas = Array.from({ length: 30 }, (_, i) => {
  const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
  const b = Math.abs(Math.sin(i * 78.233) * 12345.678) % 1;
  const x = 160 + a * 1280;
  const y = 70 + b * 380;
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1.2 + a * 2.6)}" fill="#ffd2a8" opacity="${(0.2 + b * 0.55).toFixed(2)}"/>`;
}).join("");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="fondo" cx="50%" cy="58%" r="70%">
      <stop offset="0" stop-color="#3b1407"/>
      <stop offset="0.4" stop-color="#160806"/>
      <stop offset="1" stop-color="#070708"/>
    </radialGradient>
    <radialGradient id="halo" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#ff7a3d" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="luzInterior" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff1dc" stop-opacity="1"/>
      <stop offset="0.3" stop-color="#ffb070" stop-opacity="0.85"/>
      <stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="aluminio" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fafafa"/>
      <stop offset="0.45" stop-color="#a1a1aa"/>
      <stop offset="1" stop-color="#52525b"/>
    </linearGradient>
    <linearGradient id="aluminioV" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#52525b"/>
      <stop offset="0.5" stop-color="#d4d4d8"/>
      <stop offset="1" stop-color="#52525b"/>
    </linearGradient>
    <linearGradient id="frente" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2a2a2f"/>
      <stop offset="1" stop-color="#0c0c0e"/>
    </linearGradient>
    <linearGradient id="espuma" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#141417"/>
      <stop offset="1" stop-color="#232328"/>
    </linearGradient>
    <linearGradient id="reflejoTapa" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#ff8a4a" stop-opacity="0.45"/>
      <stop offset="0.6" stop-color="#ff5a1f" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#18181b"/>
      <stop offset="0.25" stop-color="#71717a"/>
      <stop offset="0.42" stop-color="#e4e4e7"/>
      <stop offset="0.6" stop-color="#52525b"/>
      <stop offset="1" stop-color="#09090b"/>
    </linearGradient>
    <linearGradient id="grip" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#7c2d12"/>
      <stop offset="0.4" stop-color="#ff7a3d"/>
      <stop offset="1" stop-color="#431407"/>
    </linearGradient>
    <pattern id="huevera" width="34" height="34" patternUnits="userSpaceOnUse">
      <circle cx="17" cy="17" r="11" fill="#2b2b31"/>
      <circle cx="14" cy="14" r="5" fill="#34343b"/>
    </pattern>
    <filter id="d10" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter>
    <filter id="d30" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30"/></filter>
    <filter id="d60" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="60"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#fondo)"/>
  <ellipse cx="800" cy="540" rx="760" ry="430" fill="url(#halo)" filter="url(#d60)"/>
  ${chispas}

  <!-- ══ TAPA ABIERTA ══ -->
  <polygon points="300,600 1300,600 1252,150 348,150" fill="url(#aluminio)"/>
  <polygon points="322,592 1278,592 1234,168 366,168" fill="#0e0e10"/>
  <polygon points="336,584 1264,584 1222,182 378,182" fill="url(#espuma)"/>
  <polygon points="336,584 1264,584 1222,182 378,182" fill="url(#huevera)" opacity="0.55"/>
  <polygon points="336,584 1264,584 1222,182 378,182" fill="url(#reflejoTapa)"/>
  <!-- remaches de la tapa -->
  ${[360, 1240].map((x) => `<circle cx="${x}" cy="176" r="7" fill="url(#aluminioV)"/>`).join("")}

  <!-- Máquina encajada en la espuma -->
  <rect x="470" y="236" width="700" height="104" rx="52" fill="#08080a"/>
  <g>
    <rect x="500" y="254" width="70" height="68" rx="30" fill="url(#metal)"/>
    <rect x="488" y="278" width="20" height="20" rx="4" fill="#3f3f46"/>
    <rect x="550" y="250" width="430" height="76" rx="18" fill="url(#metal)"/>
    <rect x="700" y="250" width="18" height="76" fill="${NARANJA}"/>
    <rect x="726" y="250" width="4" height="76" fill="#09090b" opacity="0.6"/>
    <rect x="980" y="256" width="120" height="64" rx="10" fill="url(#grip)"/>
    ${Array.from({ length: 14 }, (_, k) => `<rect x="${988 + k * 8}" y="258" width="3" height="60" fill="#09090b" opacity="0.35"/>`).join("")}
    <rect x="1100" y="266" width="62" height="44" rx="8" fill="#e4e4e7" opacity="0.35" stroke="#f4f4f5" stroke-opacity="0.7" stroke-width="2"/>
    <rect x="1104" y="270" width="12" height="36" fill="${NARANJA}" opacity="0.9"/>
    <polygon points="1162,272 1162,304 1190,292 1190,284" fill="#a1a1aa"/>
    <rect x="1190" y="287" width="26" height="2.5" fill="#f4f4f5"/>
  </g>

  <!-- Fila de cartuchos -->
  ${cartuchos}

  <!-- ══ INTERIOR DE LA BASE ══ -->
  <ellipse cx="800" cy="620" rx="520" ry="120" fill="url(#luzInterior)" filter="url(#d30)"/>

  <!-- Caja kit Proton -->
  <g>
    <rect x="1086" y="478" width="170" height="220" rx="10" fill="#111114" stroke="#3f3f46" stroke-width="2"/>
    <rect x="1086" y="478" width="170" height="12" rx="6" fill="#27272a"/>
    <rect x="1100" y="498" width="142" height="90" rx="10" fill="#ffffff"/>
    <image href="${logo("proton.png")}" x="1108" y="503" width="126" height="80" preserveAspectRatio="xMidYMid meet"/>
  </g>

  <!-- Cajas de agujas EZ -->
  <g>
    <rect x="948" y="446" width="150" height="260" rx="8" fill="#e4e4e7"/>
    <rect x="930" y="464" width="150" height="250" rx="8" fill="#fafafa" stroke="#d4d4d8" stroke-width="2"/>
    <rect x="930" y="464" width="150" height="26" rx="8" fill="#16a34a"/>
    <rect x="930" y="480" width="150" height="10" fill="#16a34a"/>
    <image href="${logo("ez.png")}" x="942" y="498" width="126" height="44" preserveAspectRatio="xMidYMid meet"/>
    <text x="1005" y="562" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="11" letter-spacing="1" fill="#3f3f46">CARTRIDGE NEEDLES</text>
  </g>

  <!-- Botes de tinta -->
  ${botesSvg}

  <!-- luz que rebosa por el borde -->
  <ellipse cx="800" cy="604" rx="470" ry="26" fill="#ffd9b0" opacity="0.7" filter="url(#d10)"/>

  <!-- ══ FRENTE DE LA BASE ══ -->
  <rect x="300" y="600" width="1000" height="276" rx="16" fill="url(#frente)"/>
  <rect x="290" y="590" width="1020" height="22" rx="6" fill="url(#aluminio)"/>
  <rect x="300" y="740" width="1000" height="6" fill="#050506" opacity="0.8"/>
  <rect x="300" y="746" width="1000" height="2" fill="#3f3f46"/>
  <!-- esquineras -->
  ${[
    [282, 592],
    [1258, 592],
    [282, 834],
    [1258, 834],
  ]
    .map(([x, y]) => `<rect x="${x}" y="${y}" width="60" height="50" rx="10" fill="url(#aluminio)"/><circle cx="${x + 30}" cy="${y + 25}" r="5" fill="#3f3f46"/>`)
    .join("")}
  <!-- cierres -->
  ${[470, 1070]
    .map(
      (x) => `<rect x="${x}" y="612" width="60" height="62" rx="6" fill="url(#aluminioV)"/>
      <rect x="${x + 12}" y="632" width="36" height="22" rx="4" fill="#27272a"/>
      <rect x="${x + 18}" y="640" width="24" height="6" rx="3" fill="${NARANJA}"/>`,
    )
    .join("")}
  <!-- asa -->
  <rect x="690" y="642" width="220" height="30" rx="15" fill="#09090b" stroke="url(#aluminioV)" stroke-width="5"/>
  <rect x="676" y="634" width="30" height="28" rx="6" fill="url(#aluminioV)"/>
  <rect x="894" y="634" width="30" height="28" rx="6" fill="url(#aluminioV)"/>
  <!-- marca -->
  <text x="800" y="812" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="900" font-size="40" letter-spacing="14" fill="#e4e4e7" opacity="0.92">FEDE GAS</text>
  <text x="800" y="846" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="14" letter-spacing="7" fill="${NARANJA}">SEMINARIO · KIT DE ALUMNO</text>

  <!-- suelo -->
  <ellipse cx="800" cy="900" rx="560" ry="28" fill="#000" opacity="0.7" filter="url(#d10)"/>
  <ellipse cx="800" cy="905" rx="520" ry="22" fill="${NARANJA}" opacity="0.18" filter="url(#d30)"/>
</svg>`;

async function main() {
  const res = new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={W} height={H} alt="" />,
    { width: W, height: H },
  );
  const png = join(raiz, "src/assets/pdf/kit.png");
  writeFileSync(png, Buffer.from(await res.arrayBuffer()));
  // A JPG para que el PDF pese menos
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-q:v", "3", join(raiz, "src/assets/pdf/kit.jpg")]);
  unlinkSync(png);
  console.log("kit.jpg listo");
}
main();
