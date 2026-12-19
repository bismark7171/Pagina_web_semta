/**
 * src/data/heroSlides.ts
 * Diapositivas destacadas para el slider principal de la página de inicio.
 */

export interface HeroBoton {
  text: string;
  path: string;
  icono?: string;
}

export interface HeroSlide {
  imagen: string;
  alt: string;
  chip: string;
  titulo: string;
  descripcion: string;
  captionIcono: string;
  captionLabel: string;
  captionTitulo: string;
  captionTexto: string;
  botones: HeroBoton[];
  cta?: { label: string; href: string };
  ctaSecundario?: { label: string; href: string };
}

export const heroSlides: HeroSlide[] = [
  {
    imagen:
      "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=2000&q=85",
    alt: "Imagen referencial: comunidades andinas cosechando cultivos nativos en el altiplano boliviano",
    chip: "Agroecología Andina",
    titulo: "Agua, producción sostenible y comunidades con futuro",
    descripcion:
      "Trabajamos con comunidades del Altiplano y los Valles de Bolivia para cuidar el agua y fortalecer la producción agroecológica.",
    captionIcono: "eco",
    captionLabel: "Impacto Territorial",
    captionTitulo: "Impacto Territorial",
    captionTexto: "Conoce las iniciativas y territorios publicados por SEMTA central.",
    botones: [
      { text: "Conoce nuestros proyectos", path: "/proyectos", icono: "arrow_forward" },
      { text: "Contactar a SEMTA", path: "/contacto", icono: "mail" },
    ],
    cta: { label: "Conoce nuestros proyectos", href: "/proyectos" },
    ctaSecundario: { label: "Contactar a SEMTA", href: "/contacto" },
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=2000&q=85",
    alt: "Imagen referencial: sistemas de captación de agua y riego tecnificado en zonas rurales",
    chip: "Seguridad Hídrica",
    titulo: "Cosecha de agua y tecnologías limpias para el cambio climático",
    descripcion:
      "Diseño e implementación de atajados familiares, riego por goteo y reservorios comunitarios para garantizar agua en épocas de sequía severa.",
    captionIcono: "water_drop",
    captionLabel: "Infraestructura Comunitaria",
    captionTitulo: "Infraestructura Comunitaria",
    captionTexto: "Consulta proyectos de agua, riego y tecnologías apropiadas.",
    botones: [
      { text: "Conoce nuestros proyectos", path: "/proyectos", icono: "arrow_forward" },
      { text: "Ver tecnologías de agua", path: "/proyectos?tipo=agua", icono: "water_drop" },
    ],
    cta: { label: "Conoce nuestros proyectos", href: "/proyectos" },
    ctaSecundario: { label: "Ver tecnologías de agua", href: "/proyectos?tipo=agua" },
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=2000&q=85",
    alt: "Imagen referencial: mujeres líderes comunitarias en talleres de formación agroecológica",
    chip: "Equidad de Género",
    titulo: "Mujeres campesinas liderando la gestión de recursos y microempresas",
    descripcion:
      "Fortalecimiento organizativo, empoderamiento económico y formación técnica de lideresas rurales para el desarrollo sostenible de sus comunidades.",
    captionIcono: "groups",
    captionLabel: "Liderazgo Rural",
    captionTitulo: "Liderazgo Rural",
    captionTexto: "Conoce nuestro trabajo de formación y organización comunitaria.",
    botones: [
      { text: "Conoce nuestros proyectos", path: "/proyectos", icono: "arrow_forward" },
      { text: "Transparencia y resultados", path: "/transparencia", icono: "visibility" },
    ],
    cta: { label: "Conoce nuestros proyectos", href: "/proyectos" },
    ctaSecundario: { label: "Transparencia y resultados", href: "/transparencia" },
  },
];

export default heroSlides;
