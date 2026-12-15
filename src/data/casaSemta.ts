/**
 * src/data/casaSemta.ts
 * Servicios y galería de espacios de la Casa de Campo SEMTA Achocalla.
 *
 * ACTUALIZACIÓN: Corregido para reflejar la ubicación real (Achocalla, zona
 * Mullucani), capacidades reales y servicios disponibles. "Asesoría Técnica"
 * fue trasladada a la sección Proyectos/Consultorías.
 */

import type { IServicioCasa, ICasaPhoto } from "@/types";

export const casaSemtaServicios: IServicioCasa[] = [
  {
    titulo: "Salas y Auditorio para Eventos",
    descripcion:
      "Seis ambientes equipados con proyector, audio y conectividad para asambleas, talleres, cursos y eventos institucionales en el Valle de Achocalla.",
    imagen:
      "https://images.unsplash.com/photo-1517502884422-41eaead166d4?auto=format&fit=crop&w=1200&q=80",
    alt: "Sala de conferencias y reuniones en Casa de Campo SEMTA Achocalla",
    badgeIcono: "meeting_room",
    badgeTexto: "Eventos & Talleres",
    checks: [
      "1 auditorio principal para 150 personas",
      "1 salón para 80 personas y 1 para 50 personas",
      "2 salas para 35 personas c/u · sala adicional disponible",
      "Proyector HD, ecualizador de sonido y rotafolios",
    ],
    modalidadLabel: "Disponibilidad",
    modalidad: "Por horas o jornadas completas",
  },
  {
    titulo: "Hospedaje Institucional y Comunitario",
    descripcion:
      "Alojamiento para investigadores, voluntarios, delegaciones comunitarias y grupos institucionales en el Valle de Achocalla, zona Mullucani.",
    imagen:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    alt: "Hospedaje en bloques y cabañas de la Casa de Campo SEMTA Achocalla",
    badgeIcono: "hotel",
    badgeTexto: "Alojamiento",
    checks: [
      "2 bloques de literas (damas y varones, 20 personas c/u)",
      "Cabañas familiares para 2, 3, 4 y 5 personas",
      "Capacidad total ~120 personas",
      "Agua caliente, comedor para 120–130 personas y parqueo",
    ],
    modalidadLabel: "Tarifas",
    modalidad: "Por noche o estadías extendidas · Consultar disponibilidad",
  },
  {
    titulo: "Tienda y Punto Agroecológico",
    descripcion:
      "Comercialización directa de productos agroecológicos producidos en las carpas solares de la Central Achocalla y por comunidades vinculadas a SEMTA.",
    imagen:
      "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=80",
    alt: "Productos agroecológicos en la tienda de la Casa de Campo SEMTA Achocalla",
    badgeIcono: "storefront",
    badgeTexto: "Comercio Justo",
    checks: [
      "Kale fresco y hortalizas de carpas solares propias",
      "Productos de comunidades campesinas aliadas",
      "Comercio justo: ingresos retornan a las comunidades",
      "Visita las carpas solares demostrativas en el predio",
    ],
    modalidadLabel: "Atención",
    modalidad: "Lunes a Viernes · Sábados previa coordinación",
  },
];

export const casaSemtaPhotogrid: ICasaPhoto[] = [
  {
    imagen:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85",
    alt: "Vista general de la Central Achocalla de SEMTA",
    caption: "Central de Capacitación y Experimentación Agroecológica Achocalla",
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
    alt: "Auditorio principal para 150 personas en Achocalla",
    caption: "Auditorio principal · capacidad 150 personas",
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80",
    alt: "Cabañas y bloques de hospedaje de la Central Achocalla",
    caption: "Hospedaje · cabañas y bloques para ~120 personas",
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
    alt: "Comedor de la Central Achocalla para 120-130 personas",
    caption: "Comedor · capacidad 120–130 personas",
  },
  {
    imagen:
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
    alt: "Carpas solares y tienda agroecológica de la Central Achocalla",
    caption: "Carpas solares · producción de kale y hortalizas",
  },
];

export const casaSemtaHero = {
  imagen:
    "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1600&q=85",
  alt: "Vista de la Central de Capacitación y Experimentación Agroecológica de SEMTA en Achocalla",
  direccion: "Zona Mullucani (por el segundo lago), Achocalla, La Paz",
  horario: "Lunes a Viernes 08:30 – 17:00 · Sábados previa coordinación",
};

export const casaSemtaMetrics = [
  {
    icono: "meeting_room",
    valor: "6",
    titulo: "Salas y Ambientes",
    detalle: "Capacidades: 150, 80, 50, 35 y 35 personas",
    descripcion: "Capacidades: 150, 80, 50, 35 y 35 personas",
    color: "text-primary-fixed",
  },
  {
    icono: "bed",
    valor: "~120",
    titulo: "Plazas de Hospedaje",
    detalle: "Bloques literas + Cabañas familiares",
    descripcion: "Bloques literas + Cabañas familiares",
    color: "text-secondary-fixed",
  },
  {
    icono: "storefront",
    valor: "1",
    titulo: "Punto Agroecológico",
    detalle: "Carpas solares y comercio justo",
    descripcion: "Carpas solares y comercio justo",
    color: "text-tertiary-fixed",
  },
  {
    icono: "restaurant",
    valor: "120+",
    titulo: "Plazas en Comedor",
    detalle: "Alimentación con productos agroecológicos",
    descripcion: "Alimentación con productos agroecológicos",
    color: "text-primary-fixed",
  },
];

export const casaSemtaFaq = [
  {
    pregunta: "¿Cómo puedo reservar una sala o ambiente para un evento?",
    respuesta:
      "Puedes completar el formulario de reservas en línea o contactarnos directamente por WhatsApp para verificar disponibilidad. Confirmamos en 24 horas hábiles y coordinamos los detalles del evento.",
    icono: "event",
    color: "text-primary",
  },
  {
    pregunta: "¿Qué opciones de hospedaje hay disponibles?",
    respuesta:
      "Contamos con dos modalidades: bloques de literas diferenciados por género (20 personas c/u, 2 pisos) y cabañas para 2, 3, 4 y 5 personas. La capacidad total es de aproximadamente 120 personas.",
    icono: "bed",
    color: "text-secondary",
  },
  {
    pregunta: "¿La tienda agroecológica atiende al público en general?",
    respuesta:
      "Sí, cualquier persona puede visitarnos de lunes a viernes. Los sábados atendemos previa coordinación por WhatsApp. Ofrecemos kale fresco, hortalizas de nuestras carpas solares y productos de comunidades aliadas.",
    icono: "storefront",
    color: "text-tertiary",
  },
  {
    pregunta: "¿Ofrecen servicio de alimentación para eventos y grupos?",
    respuesta:
      "Sí, contamos con cocina equipada y comedor con capacidad para 120–130 personas. Ofrecemos menús con base en producción agroecológica local, con opciones tradicionales y vegetarianas.",
    icono: "restaurant",
    color: "text-primary",
  },
  {
    pregunta: "¿Cómo llegar a la Central Achocalla?",
    respuesta:
      "La Central está en la zona Mullucani de Achocalla, La Paz, por el segundo lago. Al coordinar una visita o reserva te enviamos la ubicación exacta por WhatsApp y las referencias de acceso.",
    icono: "place",
    color: "text-secondary",
  },
];

export default casaSemtaServicios;
