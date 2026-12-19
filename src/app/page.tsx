import type { Metadata } from "next";
import HomeFeaturedProject from "@/components/home/HomeFeaturedProject";
import HeroSlider from "@/components/home/HeroSlider";
import LineasDeAccion from "@/components/home/LineasDeAccion";
import ImpactMetrics from "@/components/home/ImpactMetrics";
import MapaBolivia from "@/components/home/MapaBolivia";
import DualCallout from "@/components/home/DualCallout";
import CooperantesCarousel from "@/components/home/CooperantesCarousel";
import HomeCta from "@/components/home/HomeCta";
import QuienesSomos from "@/components/home/QuienesSomos";
import HomeNoticias from "@/components/home/HomeNoticias";
import { adminGetMunicipiosConProyectos } from "@/lib/firebase/adminProjectService";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// ISR: las visitas pueden regenerar los datos públicos tras el intervalo de caché.
export const revalidate = 60;

export default async function HomePage() {
  // Leer la presencia territorial desde el servicio de datos públicos.
  let municipios: Awaited<ReturnType<typeof adminGetMunicipiosConProyectos>> = [];

  try {
    municipios = await adminGetMunicipiosConProyectos();
  } catch {
    // Firestore no disponible → componentes usan fallback estático
  }

  return (
    <div className="flex flex-col">
      <HeroSlider />
      <QuienesSomos />
      <LineasDeAccion />
      <HomeFeaturedProject />
      <ImpactMetrics totalMunicipios={municipios.length > 0 ? municipios.length : undefined} />
      {/* Mapa dinámico: municipios con proyectos públicos desde Firestore */}
      <MapaBolivia municipios={municipios.length > 0 ? municipios : undefined} />
      <HomeNoticias />
      <DualCallout />
      <CooperantesCarousel />
      <HomeCta />
    </div>
  );
}
