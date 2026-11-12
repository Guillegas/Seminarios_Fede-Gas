import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, Inter } from "next/font/google";
import { DESCRIPCION, INSTAGRAM_URL, SITE_URL, TITULO } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Variable con eje de anchura: permite titulares extendidos (font-stretch 125%)
const archivo = Archivo({
  variable: "--font-archivo",
  axes: ["wdth"],
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITULO,
    template: "%s · Fede Gas",
  },
  description: DESCRIPCION,
  applicationName: "Seminario Fede Gas",
  authors: [{ name: "Fede Gas", url: INSTAGRAM_URL }],
  creator: "Fede Gas",
  keywords: [
    "seminario de tatuaje",
    "curso de tatuaje a color",
    "curso de tatuaje Sevilla",
    "formación para tatuadores",
    "seminario tatuaje realismo color",
    "curso neotradicional",
    "masterclass tatuaje",
    "Fede Gas",
    "Dos Hermanas",
  ],
  category: "education",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/",
    siteName: "Fede Gas · Seminario de tatuaje",
    title: TITULO,
    description: DESCRIPCION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITULO,
    description: DESCRIPCION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" suppressHydrationWarning className={`${inter.variable} ${archivo.variable} ${mono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        {/* Activa las animaciones de aparición solo si hay JavaScript */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        {children}
      </body>
    </html>
  );
}
