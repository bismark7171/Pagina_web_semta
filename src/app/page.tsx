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
import { getNoticiasPublicas } from "@/lib/firebase/noticiasService";
import { noticias as noticiasFallback } from "@/data/noticias";
import type { NoticiaItem } from "@/data/noticias";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export const revalidate = 60;

export default async function HomePage() {
  let municipios: Awaited<ReturnType<typeof adminGetMunicipiosConProyectos>> = [];
  let noticias: NoticiaItem[] = noticiasFallback;

  try {
    municipios = await adminGetMunicipiosConProyectos();
  } catch {
    // Sin conexión con SEMTA: el mapa no se muestra, nunca con datos de ejemplo
  }

  try {
    const fromFirebase = await getNoticiasPublicas();
    if (fromFirebase.length > 0) noticias = fromFirebase;
  } catch {
    // fallback estático ya asignado
  }

  return (
    <div className="flex flex-col">
      <HeroSlider />
      <QuienesSomos />
      <LineasDeAccion />
      <HomeFeaturedProject />
      <ImpactMetrics />
      {municipios.length > 0 && <MapaBolivia municipios={municipios} />}
      <HomeNoticias noticias={noticias} />
      <DualCallout />
      <CooperantesCarousel />
      <HomeCta />
    </div>
  );
}
