/**
 * src/data/ayudaRapida.ts
 * Preguntas frecuentes del chat "Ayuda". Respuestas fijas y locales, sin inteligencia
 * artificial: cada una explica en pocas palabras y lleva a la página que resuelve la duda.
 * Dirección y horario salen de Configuración web (SEMTA), nunca se escriben aquí.
 * Los precios no se repiten aquí: se remite a Casa SEMTA, su única fuente en el sitio.
 */
import type { ConfigContacto } from "@/lib/firebase/configWebService";
import { casaSemtaFaq } from "./casaSemta";

export interface RespuestaAyuda {
  id: string;
  icono: string;
  pregunta: string;
  respuesta: string;
  enlace: { texto: string; href: string };
  /** Palabras con las que la gente suele preguntar (sin tildes, en minúscula). */
  claves: string[];
  /** Se muestra como botón al abrir el chat. */
  destacada?: boolean;
}

/** Dirección y horario de la oficina con lo que SEMTA tenga configurado. */
function textoUbicacion({ direccion, ciudad, horario }: ConfigContacto): string {
  const lugar = [direccion, ciudad && !direccion.includes(ciudad) ? ciudad : ""]
    .filter(Boolean)
    .join(", ");
  const partes = [
    lugar && `Nuestra oficina está en ${lugar}.`,
    horario && `Horario de atención: ${horario}.`,
  ].filter(Boolean);
  return partes.length > 0
    ? `${partes.join(" ")} En Contacto tiene el mapa y los teléfonos.`
    : "En Contacto tiene el mapa, los teléfonos y el correo de SEMTA.";
}

const faqCasa = (palabra: string) =>
  casaSemtaFaq.find((f) => f.pregunta.toLowerCase().includes(palabra))?.respuesta ?? "";

export function respuestasAyuda(contacto: ConfigContacto): RespuestaAyuda[] {
  const lista: RespuestaAyuda[] = [
    {
      id: "reservar",
      icono: "event",
      pregunta: "¿Cómo reservo un espacio?",
      respuesta:
        "En Reservas el asistente le guía paso a paso: elige el espacio, las fechas y escribe su nombre. SEMTA revisa su solicitud y le envía el QR para pagar.",
      enlace: { texto: "Ir a Reservas", href: "/reservas" },
      claves: [
        "reserva",
        "reservar",
        "alquil",
        "espacio",
        "auditorio",
        "sala",
        "salon",
        "evento",
        "disponib",
        "fecha",
        "casa",
      ],
      destacada: true,
    },
    {
      id: "pago",
      icono: "payments",
      pregunta: "¿Cómo se paga la reserva?",
      respuesta:
        "La reserva se confirma con al menos el 50% de la cotización. Puede pagar con QR, depósito o en efectivo. Si reservó en la web, pague con el QR y suba la foto del comprobante.",
      enlace: { texto: "Ir a Reservas", href: "/reservas" },
      claves: [
        "pago",
        "pagar",
        "qr",
        "comprobante",
        "deposito",
        "efectivo",
        "adelanto",
        "cuenta",
        "transferencia",
        "banco",
      ],
      destacada: true,
    },
    {
      id: "precios",
      icono: "storefront",
      pregunta: "¿Cuánto cuesta?",
      respuesta:
        "Los precios de referencia de hospedaje, uso de espacios y alimentación están en Casa SEMTA. El monto final llega en la cotización, según las fechas y la cantidad de personas.",
      enlace: { texto: "Ver precios", href: "/casa-semta#precios-casa" },
      claves: ["precio", "costo", "cuesta", "cuanto", "tarifa", "cotiza", "valor", "descuento"],
      destacada: true,
    },
    {
      id: "estado",
      icono: "fact_check",
      pregunta: "Ya reservé, ¿cómo sé si me confirmaron?",
      respuesta:
        "Si reservó en el chat de Reservas, la respuesta de SEMTA aparece en ese mismo chat, en el mismo navegador. Si tiene dudas, escríbanos con su código de reserva.",
      enlace: { texto: "Ir a Reservas", href: "/reservas" },
      claves: [
        "confirm",
        "aprob",
        "rechaz",
        "estado",
        "respuesta",
        "codigo",
        "solicitud",
        "reserve",
      ],
    },
    {
      id: "hospedaje",
      icono: "bed",
      pregunta: "¿Tienen hospedaje y comida?",
      respuesta:
        "Sí. La Casa de Campo tiene hospedaje para grupos de hasta 110 personas y servicio de comedor con productos frescos. Indíquelo al hacer su reserva.",
      enlace: { texto: "Ver Casa SEMTA", href: "/casa-semta" },
      claves: [
        "hosped",
        "dormir",
        "alojam",
        "noche",
        "cabana",
        "litera",
        "comida",
        "comedor",
        "almuerzo",
        "aliment",
        "desayuno",
        "cena",
      ],
    },
    {
      id: "casa",
      icono: "cottage",
      pregunta: "¿Cómo llego a la Casa de Campo?",
      respuesta: faqCasa("llegar"),
      enlace: { texto: "Ver Casa SEMTA", href: "/casa-semta" },
      claves: [
        "llegar",
        "llego",
        "achocalla",
        "transporte",
        "minibus",
        "camino",
        "mullacani",
        "lago",
        "campo",
      ],
      destacada: true,
    },
    {
      id: "normas",
      icono: "gavel",
      pregunta: "¿Qué normas hay en la Casa?",
      respuesta: faqCasa("normas"),
      enlace: { texto: "Ver Casa SEMTA", href: "/casa-semta" },
      claves: [
        "norma",
        "regla",
        "alcohol",
        "bebida",
        "mascota",
        "perro",
        "gato",
        "permit",
        "prohib",
        "fumar",
      ],
    },
    {
      id: "seguridad",
      icono: "shield",
      pregunta: "¿Es un lugar seguro?",
      respuesta: faqCasa("seguro"),
      enlace: { texto: "Ver Casa SEMTA", href: "/casa-semta" },
      claves: ["seguro", "segurid", "camara", "botiquin", "ninos"],
    },
    {
      id: "ubicacion",
      icono: "place",
      pregunta: "¿Dónde está la oficina y en qué horario?",
      respuesta: textoUbicacion(contacto),
      enlace: { texto: "Ver mapa y contacto", href: "/contacto" },
      claves: [
        "oficina",
        "direccion",
        "donde",
        "ubica",
        "horario",
        "hora",
        "atienden",
        "abren",
        "telefono",
        "llamar",
        "correo",
        "sopocachi",
        "mapa",
      ],
      destacada: true,
    },
    {
      id: "certificado",
      icono: "verified",
      pregunta: "¿Cómo verifico un certificado?",
      respuesta:
        "Escriba el código que figura en el certificado y verá al instante si está registrado en SEMTA.",
      enlace: { texto: "Verificar certificado", href: "/verificar-certificado" },
      claves: ["certific", "verific", "diploma", "valido", "autentic"],
      destacada: true,
    },
    {
      id: "cursos",
      icono: "school",
      pregunta: "¿Qué cursos ofrecen?",
      respuesta:
        "En Cursos están los programas vigentes con sus fechas, módulos y cómo inscribirse.",
      enlace: { texto: "Ver cursos", href: "/cursos" },
      claves: [
        "curso",
        "capacit",
        "taller",
        "inscrib",
        "inscripc",
        "formacion",
        "clase",
        "aprender",
      ],
    },
    {
      id: "pasantias",
      icono: "badge",
      pregunta: "¿Puedo hacer una pasantía?",
      respuesta:
        "Sí. El programa es de 340 horas para estudiantes de últimos semestres o egresados. En Pasantías están los requisitos y cómo postular.",
      enlace: { texto: "Ver pasantías", href: "/pasantias" },
      claves: ["pasant", "practica", "voluntari", "estudiante", "tesis", "egresad", "universi"],
    },
    {
      id: "biblioteca",
      icono: "menu_book",
      pregunta: "¿Dónde encuentro sus publicaciones?",
      respuesta:
        "En la Biblioteca puede buscar por tema o título y abrir las publicaciones de SEMTA.",
      enlace: { texto: "Ir a la Biblioteca", href: "/biblioteca" },
      claves: [
        "bibliot",
        "libro",
        "publica",
        "documento",
        "pdf",
        "manual",
        "descarg",
        "leer",
        "cartilla",
      ],
    },
    {
      id: "proyectos",
      icono: "map",
      pregunta: "¿Dónde trabaja SEMTA?",
      respuesta:
        "En Proyectos puede ver los trabajos por municipio, línea de trabajo y estado, con su ficha completa.",
      enlace: { texto: "Ver proyectos", href: "/proyectos" },
      claves: [
        "proyecto",
        "municipio",
        "comunidad",
        "trabaj",
        "riego",
        "agua",
        "obra",
        "cooperante",
      ],
    },
    {
      id: "noticias",
      icono: "newspaper",
      pregunta: "¿Dónde veo sus novedades?",
      respuesta: "En Noticias están las actividades y novedades más recientes de SEMTA.",
      enlace: { texto: "Ver noticias", href: "/noticias" },
      claves: ["noticia", "novedad", "actividad", "evento", "reciente"],
    },
  ];
  return lista.filter((r) => r.respuesta);
}

/** Minúsculas y sin tildes, para comparar "Cuánto" con "cuanto". */
export function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

const VACIAS = new Set([
  "como",
  "donde",
  "cual",
  "cuales",
  "que",
  "para",
  "por",
  "con",
  "una",
  "uno",
  "los",
  "las",
  "del",
  "sus",
  "hay",
  "quiero",
  "quisiera",
  "necesito",
  "puedo",
  "tienen",
  "hola",
  "buenas",
  "buenos",
  "dias",
  "tardes",
  "noches",
  "favor",
  "gracias",
  "semta",
  "saber",
  "informacion",
]);

/**
 * Busca en las respuestas por las palabras escritas. Devuelve las que más coinciden,
 * de mayor a menor; vacío si nada coincide (entonces se ofrece escribir a SEMTA).
 */
export function buscarAyuda(texto: string, respuestas: RespuestaAyuda[]): RespuestaAyuda[] {
  const palabras = normalizar(texto)
    .split(/[^a-z0-9ñ]+/)
    .filter((p) => p.length >= 3 && !VACIAS.has(p));
  if (palabras.length === 0) return [];

  return respuestas
    .map((r, orden) => {
      const enPregunta = normalizar(r.pregunta);
      const puntos = palabras.reduce((total, palabra) => {
        if (r.claves.some((c) => palabra.startsWith(c) || c.startsWith(palabra))) return total + 2;
        return enPregunta.includes(palabra) ? total + 1 : total;
      }, 0);
      return { r, puntos, orden };
    })
    .filter((x) => x.puntos > 0)
    .sort((a, b) => b.puntos - a.puntos || a.orden - b.orden)
    .map((x) => x.r);
}

export interface Charla {
  tipo: "saludo" | "gracias" | "despedida" | "menu" | "persona";
  texto: string;
}

const tiene = (frase: string, opciones: string[]) =>
  opciones.some((o) => new RegExp(`(^|[^a-z])${o}([^a-z]|$)`).test(frase));

/**
 * Cortesía básica del chat: saludos, agradecimientos, despedidas, pedir el menú o
 * hablar con una persona. Devuelve null si el texto es una consulta de verdad.
 */
export function charlaAyuda(texto: string): Charla | null {
  const frase = normalizar(texto)
    .replace(/[^a-z0-9ñ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!frase) return null;

  if (
    tiene(frase, [
      "hablar con una persona",
      "con una persona",
      "persona real",
      "humano",
      "asesor",
      "asesora",
      "operador",
      "operadora",
      "agente",
      "hablar con alguien",
      "atencion al cliente",
      "llamenme",
      "contactarme",
    ])
  )
    return {
      tipo: "persona",
      texto:
        "Con gusto. Puede enviarnos su consulta por escrito y una persona del equipo de SEMTA le responderá a su correo electrónico.",
    };

  if (
    tiene(frase, [
      "gracias",
      "muchas gracias",
      "agradezco",
      "perfecto",
      "excelente",
      "genial",
      "muy amable",
    ])
  )
    return {
      tipo: "gracias",
      texto: "Es un gusto ayudarle. ¿Hay algo más en lo que podamos orientarle?",
    };

  if (tiene(frase, ["chau", "chao", "adios", "hasta luego", "hasta pronto", "nos vemos", "bye"]))
    return {
      tipo: "despedida",
      texto: "Gracias por comunicarse con SEMTA. Le deseamos un excelente día.",
    };

  const saludo = frase.match(/buen(?:os|as)? (dias|tardes|noches)/)?.[1];
  if (saludo || tiene(frase, ["hola", "holi", "saludos", "buenas", "que tal", "hey", "alo"]))
    return {
      tipo: "saludo",
      texto: `¡${saludo ? `Buen${saludo === "dias" ? "os días" : `as ${saludo}`}` : "Hola"}! Es un gusto saludarle. ¿En qué le podemos ayudar? Elija una de estas consultas o escríbala con sus propias palabras.`,
    };

  if (
    frase.split(" ").length <= 3 &&
    tiene(frase, [
      "ayuda",
      "menu",
      "opciones",
      "preguntas",
      "info",
      "informacion",
      "si",
      "ok",
      "vale",
      "claro",
      "bueno",
      "ya",
    ])
  )
    return {
      tipo: "menu",
      texto: "Estas son las consultas más frecuentes. Elija la que necesite:",
    };

  return null;
}
