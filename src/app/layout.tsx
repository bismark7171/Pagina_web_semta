import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { siteDetails } from "@/data/siteDetails";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BackToTop from "@/components/layout/BackToTop";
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
  },
  twitter: {
    card: "summary_large_image",
    title: siteDetails.metadata.title,
    description: siteDetails.metadata.description,
  },
  robots: {
    index: true,
    follow: true,
  },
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
      </head>
      <body
        className="flex min-h-screen flex-col bg-surface text-on-surface antialiased transition-colors duration-200"
        suppressHydrationWarning
      >
        <ThemeProvider>
          <ImageViewerProvider>
            <GlobalBackground />
            <Header />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <BackToTop />
            <Toaster position="top-right" richColors />
          </ImageViewerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
