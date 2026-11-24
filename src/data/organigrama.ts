/** Estructura transcrita del organigrama proporcionado por SEMTA. */
interface AreaOrganigrama {
  id: string;
  nombre: string;
  departamentos: readonly string[];
  equipoCompartido?: string;
}
export const organigramaSemta: { gobierno: readonly string[]; areas: readonly AreaOrganigrama[] } =
  {
    gobierno: ["Asamblea de Socios", "Consejo Directivo", "Dirección Ejecutiva"],
    areas: [
      {
        id: "tecnica",
        nombre: "Área Técnica",
        departamentos: [
          "Innovación Tecnológica",
          "Conservación de Ecosistemas",
          "Equidad Social",
          "Gobernanza",
        ],
        equipoCompartido: "Equipos de Campo",
      },
      {
        id: "administrativa",
        nombre: "Área Administrativa-Financiera",
        departamentos: ["Contabilidad", "Recursos Humanos", "Logística"],
      },
      {
        id: "monitoreo",
        nombre: "Área de Monitoreo y Evaluación",
        departamentos: ["Sistema de Seguimiento", "Evaluación de Impacto"],
      },
    ],
  };
