import HeroSlider from "@/components/home/HeroSlider";
import QuienesSomos from "@/components/home/QuienesSomos";
import LineasDeAccion from "@/components/home/LineasDeAccion";
import ImpactMetrics from "@/components/home/ImpactMetrics";
import MapaBolivia from "@/components/home/MapaBolivia";
import PhotoEssay from "@/components/home/PhotoEssay";
import DualCallout from "@/components/home/DualCallout";
import HomeNoticias from "@/components/home/HomeNoticias";
import CooperantesCarousel from "@/components/home/CooperantesCarousel";
import Transparencia from "@/components/home/Transparencia";
import HomeCta from "@/components/home/HomeCta";
import {
  adminGetMunicipiosConProyectos,
  adminGetHomeStats,
} from "@/lib/firebase/adminProjectService";

// ─── ISR automático ────────────────────────────────────────────────────────────
// Next.js regenera esta página en segundo plano cada 60 segundos.
// Flujo 100% automático:
//   Admin marca proyecto como público en SEMTA
//     → Firestore actualizado al instante
//     → En ≤ 60 s Next.js detecta la revalidación
//     → Mapa, métricas y listados se actualizan SIN redeploy
export const revalidate = 60;

export default async function HomePage() {
  // Leer stats y municipios desde Firestore en paralelo (Admin SDK — bypasses rules)
  let municipios: Awaited<ReturnType<typeof adminGetMunicipiosConProyectos>> = [];
  let stats: Awaited<ReturnType<typeof adminGetHomeStats>> | null = null;

  try {
    [municipios, stats] = await Promise.all([
      adminGetMunicipiosConProyectos(),
      adminGetHomeStats(),
    ]);
  } catch {
    // Firestore no disponible → componentes usan fallback estático
  }

  return (
    <div className="flex flex-col">
      <HeroSlider />
      <QuienesSomos />
      <LineasDeAccion />
      {/* Métricas dinámicas: total proyectos y municipios desde Firestore */}
      <ImpactMetrics
        totalProyectos={stats?.totalProyectos}
        totalMunicipios={stats?.totalMunicipios}
      />
      {/* Mapa dinámico: municipios con proyectos públicos desde Firestore */}
      <MapaBolivia municipios={municipios.length > 0 ? municipios : undefined} />
      <PhotoEssay />
      <DualCallout />
      <HomeNoticias />
      <CooperantesCarousel />
      <Transparencia />
      <HomeCta />
    </div>
  );
}
