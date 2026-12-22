/**
 * src/data/casaSemta.ts
 * Datos reales de la Casa de Campo SEMTA Achocalla.
 * Fuente: documento "Preguntas y respuestas para estructurar contenido web".
 * Fundada en 1986 · 3 hectáreas · 3600 msnm · Zona Mullacani, Achocalla, La Paz.
 */

import type { IServicioCasa, ICasaPhoto } from "@/types";

export const casaSemtaServicios: IServicioCasa[] = [
  {
    titulo: "Salas y Auditorio para Eventos",
    descripcion:
      "Cursos, seminarios, talleres, encuentros, cumpleaños y matrimonios, con vista al Illimani.",
    imagen:
      "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80",
    alt: "Imagen referencial: sala de conferencias y reuniones en Casa de Campo SEMTA Achocalla",
    badgeIcono: "meeting_room",
    badgeTexto: "Eventos & Talleres",
    checks: [
      "1 salón principal para 160 personas",
      "1 salón para 80 personas y 1 para 50 personas",
      "2 aulas para 35 personas c/u",
    ],
  },
  {
    titulo: "Hospedaje para Grupos e Instituciones",
    descripcion: "Alojamiento para 110 personas en bloques de literas y cabañas.",
    imagen:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    alt: "Imagen referencial: hospedaje en bloques y cabañas de la Casa de Campo SEMTA Achocalla",
    badgeIcono: "hotel",
    badgeTexto: "Alojamiento",
    checks: [
      "Bloques de literas (damas y varones) y cabañas con baño privado",
      "Wifi, parqueo y agua caliente",
    ],
  },
  {
    titulo: "Alimentación y Servicio de Comedor",
    descripcion:
      "Menú completo del día con productos frescos y agroecológicos. Facilitamos contacto para transporte.",
    imagen:
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
    alt: "Imagen referencial: comedor y cocina de la Casa de Campo SEMTA Achocalla",
    badgeIcono: "restaurant",
    badgeTexto: "Alimentación",
    checks: [
      "Desayuno, refrigerio am/pm, almuerzo y cena",
      "Cocina equipada con personal de apoyo",
    ],
  },
  {
    titulo: "Áreas Recreativas y Producción Agroecológica",
    descripcion: "Tres hectáreas de vegetación natural con vista al Illimani.",
    imagen:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    alt: "Imagen referencial: áreas verdes y carpas solares de la Casa de Campo SEMTA Achocalla",
    badgeIcono: "park",
    badgeTexto: "Recreación & Naturaleza",
    checks: [
      "Cancha de fútbol 8 y beach volley",
      "Senderos para caminata en 3 hectáreas",
      "Carpas solares con producción de kale y hortalizas",
      "Vista panorámica al Illimani y bosques de eucalipto, pino y álamo",
    ],
  },
];

export const casaSemtaPhotogrid: ICasaPhoto[] = [
  {
    imagen:
      "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1200&q=85",
    alt: "Imagen referencial: cultivos en el campo",
    caption: "Casa de Campo SEMTA Achocalla · fundada en 1986",
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    alt: "Imagen referencial: salón principal para 160 personas en Casa de Campo SEMTA Achocalla",
    caption: "Salón principal · capacidad 160 personas",
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
    alt: "Imagen referencial: cabañas con baño privado y bloques de hospedaje de la Casa de Campo SEMTA",
    caption: "Hospedaje · 110 personas en bloques y cabañas",
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
    alt: "Imagen referencial: comedor y cocina equipada de la Casa de Campo SEMTA Achocalla",
    caption: "Comedor y cocina · menú completo del día",
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
    alt: "Imagen referencial: plantines en manos de una persona",
    caption: "3 hectáreas · carpas solares, canchas y senderos",
  },
];

export const casaSemtaHero = {
  imagen:
    "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1600&q=85",
  alt: "Imagen referencial: cultivos en el campo",
  direccion:
    "Zona Mullacani (cerca al segundo lago), Achocalla, La Paz · 3600 msnm · 30 km al sur de La Paz",
  horario: "Todos los días del año · fines de semana y feriados incluidos",
};

export const casaSemtaMetrics = [
  {
    icono: "meeting_room",
    valor: "5",
    titulo: "Salas y Ambientes",
    detalle: "Capacidades: 160, 80, 50, 35 y 35 personas",
    descripcion: "Capacidades: 160, 80, 50, 35 y 35 personas",
    color: "text-primary-fixed",
  },
  {
    icono: "bed",
    valor: "110",
    titulo: "Plazas de Hospedaje",
    detalle: "Bloques literas + Cabañas con baño privado",
    descripcion: "Bloques literas + Cabañas con baño privado",
    color: "text-secondary-fixed",
  },
  {
    icono: "park",
    valor: "3 ha",
    titulo: "Área Total",
    detalle: "Vegetación natural, canchas y senderos",
    descripcion: "Vegetación natural, canchas y senderos",
    color: "text-tertiary-fixed",
  },
  {
    icono: "calendar_month",
    valor: "365",
    titulo: "Días al Año",
    detalle: "Fines de semana y feriados incluidos",
    descripcion: "Fines de semana y feriados incluidos",
    color: "text-primary-fixed",
  },
];

/** Precios de referencia (documento de la dirección). Única fuente para la web. */
export const casaSemtaTarifas = [
  { concepto: "Hospedaje", precio: "Bs 50", unidad: "por persona y noche", icono: "bed" },
  { concepto: "Uso de espacios", precio: "Bs 20", unidad: "por persona", icono: "meeting_room" },
  {
    concepto: "Alimentación completa",
    precio: "Bs 97",
    unidad: "por persona y día",
    icono: "restaurant",
  },
];

export const casaSemtaHistoria =
  "En 1986 se inició la construcción de la Central de Capacitación y Experimentación Agroecológica, para producir, investigar, capacitar y difundir en condiciones locales, con un enfoque de agroecología y autogestión, distinto al de una granja piloto clásica.";

export const casaSemtaFaq = [
  {
    pregunta: "¿Cómo reservo y cómo se paga?",
    respuesta:
      "Escríbanos por WhatsApp al 79199735, 65589433 o 73028499 (también por Messenger), todos los días. Indique las fechas, la cantidad de personas y si requiere alimentación u hospedaje. La reserva se confirma con al menos el 50% de la cotización. Aceptamos efectivo, depósito en cuenta y QR.",
    icono: "event",
    color: "text-primary",
  },
  {
    pregunta: "¿Cómo llegar a la Casa de Campo SEMTA Achocalla?",
    respuesta:
      "Está a 30 km al sur de La Paz, a 3600 msnm en el valle de Achocalla, zona Mullacani, cerca al segundo lago. Transporte público desde la calle 8 de Calacoto y desde el Alto de Molino Andino / Plaza Lustrabotas.",
    icono: "place",
    color: "text-secondary",
  },
  {
    pregunta: "¿Qué normas hay y se permite el alcohol?",
    respuesta:
      "Está prohibido el consumo de bebidas alcohólicas. Pedimos respetar las normas de urbanidad y no alejarse mucho del área central. Las mascotas se permiten bajo compromiso de cuidado.",
    icono: "gavel",
    color: "text-tertiary",
  },
  {
    pregunta: "¿Es un lugar seguro?",
    respuesta:
      "Es un ambiente cerrado y contamos con cámaras en el ingreso, botiquín de primeros auxilios y personal responsable y de apoyo en el lugar.",
    icono: "shield",
    color: "text-secondary",
  },
];

/** Opiniones de quienes visitaron la Casa (sin nombre propio). */
export const casaSemtaOpiniones = [
  {
    texto: "Lugar amplio, acogedor, buena temperatura.",
    autor: "Visitantes de la Casa SEMTA",
  },
];

export default casaSemtaServicios;
