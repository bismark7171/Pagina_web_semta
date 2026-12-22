/**
 * src/data/nosotros.ts
 * Contenido institucional sobre historia, misión, valores y trayectoria de SEMTA.
 */

import { ANIO_FUNDACION, aniosTrayectoria } from "@/lib/trayectoria";

export const nosotrosData = {
  fundacion: ANIO_FUNDACION,
  resumen:
    "Somos una organización no gubernamental boliviana comprometida con la soberanía alimentaria, la seguridad hídrica y el desarrollo agroecológico integral de los pueblos originarios.",
  enfoque:
    "A lo largo de más de cuatro décadas, SEMTA ha caminado junto a comunidades campesinas e indígenas del Altiplano y Valles Interandinos, desarrollando tecnologías apropiadas adaptadas a las realidades climáticas y culturales de Bolivia.",
  mision:
    "Promover el desarrollo sostenible y la resiliencia climática de comunidades campesinas e indígenas mediante la agroecología, la gestión integral del agua y tecnologías apropiadas con equidad y justicia social.",
  vision:
    "Comunidades rurales soberanas, organizadas y resilientes frente al cambio climático, que gestionan sus territorios y recursos naturales con equidad de género y autodeterminación.",
};

export const trayectoria = [
  {
    anio: "1982",
    evento:
      "Fundación de SEMTA por un equipo interdisciplinario pionero en tecnologías apropiadas para el altiplano.",
  },
  {
    anio: "1994",
    evento:
      "Desarrollo y difusión masiva de invernaderos solares familiares (walipinis) adaptados al frío extremo del altiplano.",
  },
  {
    anio: "2005",
    evento:
      "Implementación de programas de cosecha de agua de lluvia y microriego presurizado para comunidades vulnerables.",
  },
  {
    anio: "2015",
    evento:
      "Lanzamiento de iniciativas integrales de soberanía alimentaria y empoderamiento de lideresas comunitarias.",
  },
  {
    anio: "2024",
    evento:
      "Más de 40 años de trayectoria activa fortaleciendo la biblioteca digital, investigación aplicada y acción territorial.",
  },
];

export const valores = [
  {
    titulo: "Saber Local y Diálogo Comunitario",
    icono: "hearing",
    descripcion:
      "Respeto profundo por los saberes ancestrales de las naciones originarias y construcción dialógica del conocimiento.",
  },
  {
    titulo: "Sostenibilidad y Resiliencia Ecológica",
    icono: "eco",
    descripcion:
      "Técnicas que preservan los suelos, el agua, la biodiversidad y reducen la vulnerabilidad al cambio climático.",
  },
  {
    titulo: "Equidad de Género y Liderazgo Femenino",
    icono: "diversity_1",
    descripcion:
      "Participación protagónica de las mujeres en la toma de decisiones, propiedad económica y soberanía alimentaria.",
  },
  {
    titulo: "Transparencia y Rendición de Cuentas",
    icono: "verified_user",
    descripcion:
      "Ética, rigurosidad técnica y rendición transparente ante comunidades y entidades cooperantes.",
  },
  {
    titulo: "Tecnología Apropiada y Accesible",
    icono: "build",
    descripcion:
      "Soluciones tecnológicas de bajo costo, replicables con materiales locales y gobernadas por las familias.",
  },
  {
    titulo: "Compromiso con la Justicia Social",
    icono: "balance",
    descripcion:
      "Defensa activa de los derechos colectivos, el acceso equitativo a la tierra y los bienes comunes.",
  },
];

export const indicadoresInstitucionales = [
  {
    icono: "schedule",
    valor: String(aniosTrayectoria()),
    label: "Años de servicio",
    detalle: `Fundada en La Paz en ${ANIO_FUNDACION}`,
  },
  {
    icono: "location_city",
    valor: "35+",
    label: "Municipios",
    detalle: "En 4 departamentos del país",
  },
  {
    icono: "assignment",
    valor: "150+",
    label: "Proyectos",
    detalle: "Completados y evaluados",
  },
  {
    icono: "groups",
    valor: "12.000+",
    label: "Familias",
    detalle: "Beneficiadas directamente",
  },
];

export default nosotrosData;
