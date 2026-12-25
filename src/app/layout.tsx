import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { siteDetails } from "@/data/siteDetails";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BackToTop from "@/components/layout/BackToTop";
import AyudaFlotante from "@/components/layout/AyudaFlotante";
import ContadorVisitas from "@/components/layout/ContadorVisitas";
import { ThemeProvider, ThemeScript } from "@/components/layout/ThemeProvider";
import { ImageViewerProvider } from "@/components/ui/ImageViewerContext";
import { Toaster } from "sonner";
import { GlobalBackground } from "@/components/layout/GlobalBackground";
import { siteBackground } from "@/data/siteBackground";

const bodyFont = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const displayFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteDetails.siteUrl),
  title: {
    default: siteDetails.metadata.title,
    template: `%s · ${siteDetails.siteName}`,
  },
  description: siteDetails.metadata.description,
  openGraph: {
    title: siteDetails.metadata.title,
    description: siteDetails.metadata.description,
    url: siteDetails.siteUrl,
    siteName: siteDetails.siteName,
    locale: "es_BO",
    type: "website",
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "SEMTA" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteDetails.metadata.title,
    description: siteDetails.metadata.description,

    images: ["/images/twitter-image.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Datos estructurados para buscadores (solo hechos ya publicados en el sitio).
const organizacionJsonLd = {
  "@context": "https://schema.org",
  "@type": "NGO",
  name: "SEMTA — Servicios Múltiples de Tecnologías Apropiadas",
  alternateName: siteDetails.siteName,
  url: siteDetails.siteUrl,
  logo: `${siteDetails.siteUrl}/icon.png`,
  description: siteDetails.siteDescription,
  foundingDate: "1982",
  areaServed: "Bolivia",
};

// El pie muestra contacto y redes editables en SEMTA: regenerar cada 60 s en todas las páginas.
export const revalidate = 60;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`${bodyFont.variable} ${displayFont.variable} scroll-smooth`}
      data-global-bg={siteBackground.enabled ? "true" : undefined}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizacionJsonLd) }}
        />
      </head>
      <body
        className="flex min-h-screen flex-col bg-surface text-on-surface antialiased transition-colors duration-200"
        suppressHydrationWarning
      >
        {/* Invisible hasta presionar Tab: quien usa teclado salta el menú. */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-label-md focus:font-semibold focus:text-on-primary focus:shadow-lg"
        >
          Saltar al contenido
        </a>
        <ThemeProvider>
          <ImageViewerProvider>
            <GlobalBackground />
            <Header />
            <main id="main-content" className="flex-1 scroll-mt-20">
              {children}
            </main>
            <Footer />
            <BackToTop />
            <AyudaFlotante />
            <ContadorVisitas sitioPublico={siteDetails.siteUrl} />
            <Toaster position="top-right" richColors />
          </ImageViewerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
