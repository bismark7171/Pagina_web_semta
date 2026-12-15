/**
 * src/data/callouts.ts
 * Secciones de llamada a la acción dual (Formación / Casa SEMTA).
 */

export interface CalloutItem {
  titulo: string;
  icono: string;
  chip: string;
  descripcion: string;
  checks: string[];
  botones: Array<{
    text: string;
    path: string;
    tipo: "primary" | "ghost";
  }>;
}

export const callouts: CalloutItem[] = [
  {
    titulo: "Formación Técnica y Certificaciones Comunitarias",
    icono: "school",
    chip: "Capacitación Práctica",
    descripcion:
      "Programas certificados en agroecología andina, gestión integral del agua y diseño de tecnologías limpias con validez académica.",
    checks: [
      "Modalidades presenciales y semipresenciales en campo",
      "Carga horaria verificable con código QR institucional",
      "Docentes técnicos con experiencia de más de 20 años en terreno",
    ],
    botones: [
      { text: "Explorar cursos", path: "/cursos", tipo: "primary" },
      { text: "Verificar certificación", path: "/verificar-certificado", tipo: "ghost" },
    ],
  },
  {
    titulo: "Casa de Campo SEMTA Achocalla: Hospedaje y Encuentros",
    icono: "cottage",
    chip: "Hospedaje & Eventos",
    descripcion:
      "Central de Capacitación y Experimentación Agroecológica en el Valle de Achocalla, La Paz: 6 salas, hospedaje para ~120 personas y tienda agroecológica.",
    checks: [
      "6 salas y auditorio para 35 a 150 personas",
      "Hospedaje en bloques de literas y cabañas familiares (~120 plazas)",
      "Comedor para 120–130 personas con alimentación agroecológica",
    ],
    botones: [
      { text: "Conocer la Central Achocalla", path: "/casa-semta", tipo: "primary" },
      { text: "Reservar espacio", path: "/reservas", tipo: "ghost" },
    ],
  },
];

export default callouts;
