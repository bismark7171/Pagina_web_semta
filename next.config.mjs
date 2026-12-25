import path from "path";
import { fileURLToPath } from "url";

// La carpeta superior tiene otro package-lock.json: la raíz es este proyecto.
const raiz = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: raiz },
  // Permite verificar un build sin bloquear el .next del servidor de desarrollo.
  distDir: process.env.SEMTA_BUILD_DIR || ".next",
  images: {
    // Next 16 solo acepta las calidades listadas (SectionHero usa 40 para el fondo).
    qualities: [40, 75],
    remotePatterns: [
      {
        // Fotos que sube el sistema SEMTA
        protocol: "https",
        hostname: "res.cloudinary.com",
        pathname: "/qtgzf0y4/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "sumandovoces.com.bo",
      },
    ],
  },
  async redirects() {
    // Direcciones antiguas: redirección permanente (308) para que Google pase su
    // valor a la página nueva y no las muestre como páginas sin título.
    return [
      { source: "/agenda", destination: "/noticias", permanent: true },
      { source: "/biblioteca-digital", destination: "/biblioteca", permanent: true },
      { source: "/reservar", destination: "/reservas#consulta", permanent: true },
      // La voz está dentro del chat de reservas: una sola conversación.
      { source: "/llamar", destination: "/reservas#asistente", permanent: true },
    ];
  },
  async headers() {
    // Encabezados que no cambian el comportamiento del sitio. El micrófono queda
    // permitido solo para este dominio porque el chat de reservas permite hablar.
    const seguridad = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
    ];
    return [{ source: "/:path*", headers: seguridad }];
  },
};

export default nextConfig;
