/** @type {import('next').NextConfig} */
const nextConfig = {
  // Permite verificar un build sin bloquear el .next del servidor de desarrollo.
  distDir: process.env.SEMTA_BUILD_DIR || ".next",
  images: {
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
  async headers() {
    // Encabezados que no cambian el comportamiento del sitio. El micrófono queda
    // permitido solo para este dominio porque /llamar usa llamadas de voz.
    const seguridad = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(self), geolocation=()" },
    ];
    return [{ source: "/:path*", headers: seguridad }];
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = false;
    }
    return config;
  },
};

export default nextConfig;
