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
      "Cinco ambientes para cursos, seminarios, campamentos, talleres, encuentros, cumpleaños y matrimonios en el Valle de Achocalla, con vista panorámica al Illimani.",
    imagen:
      "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80",
    alt: "Imagen referencial: sala de conferencias y reuniones en Casa de Campo SEMTA Achocalla",
    badgeIcono: "meeting_room",
    badgeTexto: "Eventos & Talleres",
    checks: [
      "1 salón principal para 160 personas",
      "1 salón para 80 personas y 1 para 50 personas",
      "2 aulas para 35 personas c/u",
      "Disponible todos los días del año, incluyendo fines de semana y feriados",
    ],
    modalidadLabel: "Disponibilidad",
    modalidad: "Todos los días del año · fines de semana y feriados incluidos",
  },
  {
    titulo: "Hospedaje para Grupos e Instituciones",
    descripcion:
      "Alojamiento para 110 personas entre bloques de literas y cabañas, con baños privados en cabañas, wifi, parqueo y comedor para todo el grupo.",
    imagen:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    alt: "Imagen referencial: hospedaje en bloques y cabañas de la Casa de Campo SEMTA Achocalla",
    badgeIcono: "hotel",
    badgeTexto: "Alojamiento",
    checks: [
      "Bloques de literas (damas y varones) y cabañas con baño privado",
      "Capacidad total 110 personas",
      "Wifi, parqueo y agua caliente",
      "Tarifa referencial: Bs 50 por persona/noche",
    ],
    modalidadLabel: "Tarifas",
    modalidad: "Bs 50 por persona/noche · descuentos por volumen",
  },
  {
    titulo: "Alimentación y Servicio de Comedor",
    descripcion:
      "Cocina equipada y comedor para grupos. Menú completo del día con productos frescos y agroecológicos. Se facilita contacto para transporte.",
    imagen:
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=1200&q=80",
    alt: "Imagen referencial: comedor y cocina de la Casa de Campo SEMTA Achocalla",
    badgeIcono: "restaurant",
    badgeTexto: "Alimentación",
    checks: [
      "Desayuno, refrigerio am/pm, almuerzo y cena",
      "Cocina equipada con personal de apoyo",
      "Pago en efectivo, depósito en cuenta o QR",
      "Tarifa referencial: Bs 97 por persona/día (menú completo)",
    ],
    modalidadLabel: "Tarifa",
    modalidad: "Bs 97 por persona/día · menú completo",
  },
  {
    titulo: "Áreas Recreativas y Producción Agroecológica",
    descripcion:
      "Tres hectáreas con vegetación natural, vista al Illimani, carpas solares demostrativas, cancha de fútbol 8, beach volley y senderos para caminata.",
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
    modalidadLabel: "Acceso",
    modalidad: "Incluido en la tarifa de uso de espacios (Bs 20 por persona)",
  },
];

export const casaSemtaPhotogrid: ICasaPhoto[] = [
  {
    imagen:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85",
    alt: "Imagen referencial: vista general de la Casa de Campo SEMTA en el valle de Achocalla",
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
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    alt: "Imagen referencial: carpas solares y áreas verdes de la Casa de Campo SEMTA Achocalla",
    caption: "3 hectáreas · carpas solares, canchas y senderos",
  },
];

export const casaSemtaHero = {
  imagen:
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1600&q=85",
  alt: "Imagen referencial: vista panorámica de la Casa de Campo SEMTA Achocalla con el Illimani al fondo",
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

export const casaSemtaFaq = [
  {
    pregunta: "¿Cómo puedo reservar y cuál es el costo?",
    respuesta:
      "Contáctanos por WhatsApp al 79199735, 65589433 o 73028499. Las tarifas referenciales son: Hospedaje Bs 50 por persona/noche, Uso de espacios Bs 20 por persona, Alimentación completa (desayuno, refrigerio am/pm, almuerzo y cena) Bs 97 por persona. Se realizan descuentos por cantidad. Para reservar se requiere el 50% del importe.",
    icono: "event",
    color: "text-primary",
  },
  {
    pregunta: "¿Qué opciones de hospedaje hay disponibles?",
    respuesta:
      "Contamos con bloques de literas diferenciados (damas y varones) y cabañas con baño privado. La capacidad total es de 110 personas. Se permiten mascotas bajo compromiso de cuidado.",
    icono: "bed",
    color: "text-secondary",
  },
  {
    pregunta: "¿Qué tipo de eventos se pueden realizar?",
    respuesta:
      "Cursos, seminarios, campamentos, talleres, encuentros institucionales, cumpleaños, matrimonios y retiros. El lugar está disponible todos los días del año, incluyendo fines de semana y feriados.",
    icono: "celebration",
    color: "text-tertiary",
  },
  {
    pregunta: "¿Qué servicios básicos están incluidos?",
    respuesta:
      "WiFi, área de parqueo, cocina equipada, comedor, agua caliente, baños privados en cabañas, cancha de fútbol 8, beach volley y senderos de caminata en 3 hectáreas. Contamos con personal responsable y de apoyo. También facilitamos contacto para transporte.",
    icono: "wifi",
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
    pregunta: "¿Cómo se paga y cuál es la política de reserva?",
    respuesta:
      "Se acepta efectivo, depósito en cuenta y QR. Para reservar se requiere al menos el 50% del importe de la cotización. Al agendar necesitamos las fechas, la cantidad de personas y si requieres alimentación y/o hospedaje.",
    icono: "payments",
    color: "text-primary",
  },
  {
    pregunta: "¿Es un lugar seguro?",
    respuesta:
      "Es un ambiente cerrado y contamos con cámaras en el ingreso, botiquín de primeros auxilios y personal responsable y de apoyo en el lugar.",
    icono: "shield",
    color: "text-secondary",
  },
  {
    pregunta: "¿Qué se puede hacer y ver en la Casa y sus alrededores?",
    respuesta:
      "Puedes realizar caminatas y observar la producción en carpas solares. El valle ofrece una vista del Illimani y pequeños bosques de eucalipto, pino, álamo y kiswara. Cerca de la Casa se encuentra el segundo lago de Achocalla.",
    icono: "hiking",
    color: "text-tertiary",
  },
  {
    pregunta: "¿Cuál es la historia de la Casa de Campo SEMTA?",
    respuesta:
      "En 1986 se inició la construcción de la Central de Capacitación y Experimentación Agroecológica. Su finalidad fue desarrollar actividades de producción, investigación-experimentación, capacitación y difusión en condiciones locales, alejándose del funcionamiento de una clásica «granja piloto». Todas las actividades se enmarcan en la agroecología y la autogestión.",
    icono: "history_edu",
    color: "text-primary",
  },
  {
    pregunta: "¿Por qué canales y en qué horario puedo consultar?",
    respuesta:
      "Por WhatsApp (79199735, 65589433 o 73028499) y por Messenger, todos los días, a cualquier hora. También estamos en Facebook como «Casa de Campo Semta Achocalla».",
    icono: "support_agent",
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
