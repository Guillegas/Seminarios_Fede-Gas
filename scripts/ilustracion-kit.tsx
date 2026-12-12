// Genera src/assets/pdf/kit.png: maletín abierto con luz y las marcas del kit alrededor (para los PDF).
// Uso: npx tsx scripts/ilustracion-kit.tsx
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";

const raiz = join(__dirname, "..");
const b64 = (f: string) => readFileSync(join(raiz, f)).toString("base64");
const logo = (f: string) => `data:image/png;base64,${b64(`src/assets/marcas/${f}`)}`;

const W = 1400;
const H = 1000;
const cx = W / 2;

// Rayos de luz que salen del maletín
const rayos = Array.from({ length: 13 }, (_, i) => {
  const a = (-150 + i * 10) * (Math.PI / 180); // abanico hacia arriba
  const largo = 620 + (i % 3) * 90;
  const ancho = 0.035 + (i % 2) * 0.02;
  const x0 = cx;
  const y0 = 560;
  const p1 = [x0 + Math.cos(a - ancho) * largo, y0 + Math.sin(a - ancho) * largo];
  const p2 = [x0 + Math.cos(a + ancho) * largo, y0 + Math.sin(a + ancho) * largo];
  return `<polygon points="${x0 - 60},${y0} ${p1.join(",")} ${p2.join(",")} ${x0 + 60},${y0}" fill="url(#rayo)" opacity="${0.35 + (i % 4) * 0.12}"/>`;
}).join("");

// Partículas de luz
const chispas = Array.from({ length: 46 }, (_, i) => {
  const r = (Math.sin(i * 12.9898) * 43758.5453) % 1;
  const r2 = (Math.sin(i * 78.233) * 12345.678) % 1;
  const x = cx + (Math.abs(r) - 0.5) * 760;
  const y = 120 + Math.abs(r2) * 430;
  const t = 1.5 + Math.abs(r * r2) * 4;
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${t.toFixed(1)}" fill="#ffd2a8" opacity="${(0.35 + Math.abs(r2) * 0.6).toFixed(2)}"/>`;
}).join("");

// Botes de tinta que asoman del maletín
const botes = [
  { x: 520, c: "#e11d48", h: 150 },
  { x: 585, c: "#f59e0b", h: 175 },
  { x: 655, c: "#22c55e", h: 160 },
  { x: 740, c: "#3b82f6", h: 180 },
  { x: 810, c: "#a855f7", h: 150 },
]
  .map(
    ({ x, c, h }) => `
  <g>
    <rect x="${x}" y="${560 - h}" width="52" height="${h}" rx="10" fill="#18181b" stroke="#3f3f46" stroke-width="2"/>
    <rect x="${x + 6}" y="${560 - h + 40}" width="40" height="${h - 60}" rx="6" fill="${c}"/>
    <rect x="${x + 6}" y="${560 - h + 40}" width="12" height="${h - 60}" rx="5" fill="#ffffff" opacity="0.25"/>
    <rect x="${x + 10}" y="${560 - h - 34}" width="32" height="38" rx="6" fill="#27272a"/>
    <rect x="${x + 18}" y="${560 - h - 56}" width="16" height="26" rx="5" fill="#3f3f46"/>
  </g>`,
  )
  .join("");

// Tarjeta con logo alrededor del maletín
const tarjeta = (x: number, y: number, w: number, h: number, contenido: string) => `
  <g>
    <rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="26" fill="#ff5a1f" opacity="0.18" filter="url(#difuso)"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="#ffffff"/>
    ${contenido}
  </g>`;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <radialGradient id="fondo" cx="50%" cy="55%" r="65%">
      <stop offset="0" stop-color="#3a1608"/>
      <stop offset="0.45" stop-color="#140906"/>
      <stop offset="1" stop-color="#09090b"/>
    </radialGradient>
    <linearGradient id="rayo" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#ffb27a" stop-opacity="0.95"/>
      <stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="boca" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#fff4e0"/>
      <stop offset="0.35" stop-color="#ffb066"/>
      <stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cuerpo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3f3f46"/>
      <stop offset="0.12" stop-color="#27272a"/>
      <stop offset="1" stop-color="#0f0f12"/>
    </linearGradient>
    <linearGradient id="tapa" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#18181b"/>
      <stop offset="1" stop-color="#3f3f46"/>
    </linearGradient>
    <linearGradient id="filo" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#ff5a1f" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#ffb27a"/>
      <stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/>
    </linearGradient>
    <filter id="difuso" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
    <filter id="muydifuso" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#fondo)"/>

  <!-- Luz -->
  <g filter="url(#difuso)">${rayos}</g>
  <ellipse cx="${cx}" cy="560" rx="330" ry="140" fill="url(#boca)" filter="url(#muydifuso)"/>
  ${chispas}

  <!-- Tapa abierta (inclinada hacia atrás) -->
  <polygon points="${cx - 300},560 ${cx + 300},560 ${cx + 250},330 ${cx - 250},330" fill="url(#tapa)" stroke="#52525b" stroke-width="3"/>
  <polygon points="${cx - 270},548 ${cx + 270},548 ${cx + 228},350 ${cx - 228},350" fill="#0c0c0e"/>
  <polygon points="${cx - 270},548 ${cx + 270},548 ${cx + 228},350 ${cx - 228},350" fill="url(#boca)" opacity="0.55"/>

  <!-- Productos -->
  ${botes}
  <!-- Máquina tipo pen -->
  <g transform="rotate(-28 ${cx + 175} 470)">
    <rect x="${cx + 120}" y="380" width="44" height="210" rx="20" fill="#27272a" stroke="#71717a" stroke-width="2"/>
    <rect x="${cx + 120}" y="430" width="44" height="18" fill="#ff5a1f"/>
    <rect x="${cx + 134}" y="590" width="16" height="40" rx="4" fill="#a1a1aa"/>
  </g>

  <!-- Cuerpo del maletín -->
  <rect x="${cx - 320}" y="556" width="640" height="250" rx="26" fill="url(#cuerpo)" stroke="#52525b" stroke-width="3"/>
  <rect x="${cx - 320}" y="556" width="640" height="10" fill="url(#filo)"/>
  <rect x="${cx - 300}" y="680" width="600" height="6" rx="3" fill="#18181b"/>
  <!-- Cierres y asa -->
  <rect x="${cx - 210}" y="600" width="60" height="36" rx="6" fill="#52525b"/>
  <rect x="${cx + 150}" y="600" width="60" height="36" rx="6" fill="#52525b"/>
  <rect x="${cx - 196}" y="610" width="32" height="10" rx="3" fill="#ff5a1f"/>
  <rect x="${cx + 164}" y="610" width="32" height="10" rx="3" fill="#ff5a1f"/>
  <text x="${cx}" y="760" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="900" font-size="40" letter-spacing="10" fill="#f4f4f5" opacity="0.9">FEDE GAS</text>
  <!-- Reflejo en el suelo -->
  <ellipse cx="${cx}" cy="835" rx="360" ry="26" fill="#ff5a1f" opacity="0.22" filter="url(#difuso)"/>

  <!-- Marcas alrededor -->
  ${tarjeta(90, 150, 300, 190, `<image href="${logo("proton.png")}" x="125" y="168" width="230" height="155" preserveAspectRatio="xMidYMid meet"/>`)}
  ${tarjeta(1010, 150, 300, 190, `<image href="${logo("ez.png")}" x="1030" y="200" width="260" height="90" preserveAspectRatio="xMidYMid meet"/>`)}
  ${tarjeta(70, 640, 320, 170, `<image href="${logo("radiant.png")}" x="95" y="660" width="270" height="130" preserveAspectRatio="xMidYMid meet"/>`)}
  ${tarjeta(1010, 640, 320, 170, `<text x="1170" y="745" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-weight="900" font-size="72" letter-spacing="6" fill="#09090b">HYPE</text>`)}

  <!-- Líneas de unión -->
  <g stroke="#ff5a1f" stroke-width="2" stroke-dasharray="4 10" opacity="0.6" fill="none">
    <path d="M 390 260 Q 520 300 ${cx - 230} 400"/>
    <path d="M 1010 260 Q 880 300 ${cx + 230} 400"/>
    <path d="M 390 720 Q 440 700 ${cx - 320} 690"/>
    <path d="M 1010 720 Q 960 700 ${cx + 320} 690"/>
  </g>
</svg>`;

async function main() {
  const res = new ImageResponse(
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} width={W} height={H} alt="" />,
    { width: W, height: H },
  );
  const png = Buffer.from(await res.arrayBuffer());
  writeFileSync(join(raiz, "src/assets/pdf/kit.png"), png);
  console.log("kit.png", Math.round(png.length / 1024), "KB");
}
main();
