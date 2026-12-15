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
      "Infraestructura demostrativa fundada en 1986 en el Valle de Achocalla (3600 msnm), a 30 km de La Paz. 5 salas, 110 plazas de hospedaje, comedor y 3 hectáreas naturales.",
    checks: [
      "5 salas para 35 a 160 personas · disponible todos los días del año",
      "110 plazas en bloques de literas y cabañas con baño privado",
      "Vista panorámica al Illimani · canchas y senderos en 3 hectáreas",
    ],
    botones: [
      { text: "Conocer la Central Achocalla", path: "/casa-semta", tipo: "primary" },
      { text: "Reservar espacio", path: "/reservas", tipo: "ghost" },
    ],
  },
];

export default callouts;
