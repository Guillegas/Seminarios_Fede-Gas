import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Permite abrir el servidor de desarrollo desde otros dispositivos de la red local
  allowedDevOrigins: ["192.168.*.*", "*.local"],
  // Logos de marcas que se leen del disco al generar los PDF (formulario y panel)
  outputFileTracingIncludes: {
    "/**": ["src/assets/marcas/*.png"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
