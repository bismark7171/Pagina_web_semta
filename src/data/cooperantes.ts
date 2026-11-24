/** Aliados históricos de SEMTA. Fuentes de imágenes: public/logos/aliados/fuentes.json. */
export const aliados = [
  {
    nombre: "Agencia Suiza para el Desarrollo y la Cooperación (COSUDE)",
    logo: "/logos/aliados/cosude.png",
  },
  { nombre: "Unión Europea en Bolivia", logo: "/logos/aliados/ue.svg" },
  { nombre: "MISEREOR (Alemania)", logo: "/logos/aliados/misereor.svg" },
  { nombre: "HELVETAS Swiss Intercooperation", logo: "/logos/aliados/helvetas.png" },
  { nombre: "Bread for the World (Brot für die Welt)", logo: "/logos/aliados/brot.svg" },
  { nombre: "Inter-American Foundation (IAF)", logo: "/logos/aliados/iaf.png" },
  { nombre: "Fundación McKnight", logo: "/logos/aliados/mcknight.svg" },
  { nombre: "Fondo para el Medio Ambiente Mundial (GEF)", logo: "/logos/aliados/gef.svg" },
  { nombre: "PNUD Bolivia", logo: "/logos/aliados/pnud.png" },
  { nombre: "AECID Cooperación Española", logo: "/logos/aliados/aecid.png" },
];

// Compatibilidad con indicadores que consumen la lista de nombres.
export const cooperantes: string[] = aliados.map((aliado) => aliado.nombre);
export default cooperantes;
