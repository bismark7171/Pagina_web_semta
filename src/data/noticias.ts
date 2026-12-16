/**
 * src/data/noticias.ts
 * Artículos y noticias institucionales de SEMTA.
 *
 * FASE 1: contenido estático con artículos reales.
 * FASE 2 (pendiente): el equipo desde SEMTA central pega un link →
 *   el sistema jala el contenido automáticamente desde Firebase.
 *
 * contenido[]: párrafos del artículo — se muestran directamente en /noticias
 *   sin que el usuario tenga que salir de la página.
 * Si contenido está vacío o ausente → solo se muestra el resumen.
 */

export interface NoticiaItem {
  id: string;
  titulo: string;
  resumen: string;
  categoria: string;
  fecha: string; // ISO YYYY-MM-DD
  imagen: string;
  alt: string;
  urlExterna?: string; // Fuente original (solo para atribución)
  fuente?: string; // Nombre del medio externo
  contenido?: string[]; // Párrafos completos del artículo
}

export const noticias: NoticiaItem[] = [
  {
    id: "noticia-mujeres-escazu-2026",
    titulo:
      "Más de 20 defensoras ambientales se capacitan en herramientas legales bajo el Acuerdo de Escazú",
    resumen:
      "Mujeres defensoras de derechos ambientales de La Paz, Potosí y Oruro participaron en un taller impulsado por SEMTA y LIDEMA para fortalecer sus herramientas legales frente a vulneraciones ambientales.",
    categoria: "Gobernanza de Mujeres",
    fecha: "2026-02-20",
    imagen:
      "https://sumandovoces.com.bo/wp-content/uploads/2026/02/WhatsApp-Image-2026-02-20-at-09.58.39.jpeg",
    alt: "Mujeres defensoras del medio ambiente en taller de capacitación legal - Foto: Sumando Voces",
    urlExterna:
      "https://sumandovoces.com.bo/mas-de-20-defensoras-ambientales-se-capacitan-en-herramientas-legales-y-de-proteccion-bajo-el-acuerdo-de-escazu/",
    fuente: "Sumando Voces",
    contenido: [
      'Más de 20 mujeres defensoras de derechos ambientales de La Paz, Potosí y Oruro participaron en un taller de capacitación orientado a fortalecer sus herramientas legales y mecanismos de protección, en el marco del proyecto "Mujeres por Escazú en Bolivia: defensoras indígenas y rurales por la igualdad de género y la justicia ambiental".',
      "La iniciativa busca equipar a las participantes con conocimientos jurídicos y una ruta crítica clara para encaminar denuncias por vulneraciones ambientales dentro del marco normativo boliviano, informó Daniel Poca, director de SEMTA.",
      '"El objetivo principal es munirlas de herramientas legales y orientar cómo deben proceder cuando enfrentan afectaciones, para que esas vulneraciones sean canalizadas correctamente por la vía normativa y legal", explicó Poca.',
      "Uno de los ejes centrales fue la socialización del Acuerdo de Escazú, tratado regional ratificado por Bolivia que garantiza el acceso a la información ambiental, la participación pública en la toma de decisiones y la protección de personas defensoras del medio ambiente.",
      "El proyecto es ejecutado de manera conjunta por la Liga de Defensa del Medio Ambiente (LIDEMA) y SEMTA, con financiamiento del Gran Ducado de Luxembourg y el respaldo de ONU Mujeres. El proceso continuará en Cochabamba y concluirá en Santa Cruz, con el objetivo de capacitar a 60 mujeres en el eje central del país.",
    ],
  },
  {
    id: "noticia-productos-agroecologicos-semta",
    titulo:
      "SEMTA saca al mercado productos saludables desde su Central Agroecológica en Achocalla",
    resumen:
      "La ONG produce y distribuye kale, zanahoria rallada, coleslaw, lechuga y espinaca desde sus carpas solares en Achocalla. Los productos ya están disponibles en Hipermaxi.",
    categoria: "Agroecología",
    fecha: "2025-11-10",
    imagen:
      "https://sumandovoces.com.bo/wp-content/uploads/2025/01/WhatsApp-Image-2025-01-31-at-09.43.33-2048x1153.jpeg",
    alt: "Productos agroecológicos de SEMTA - Foto: Sumando Voces",
    urlExterna:
      "https://sumandovoces.com.bo/semta-saca-al-mercado-productos-saludables-una-opcion-que-apuesta-por-la-agroecologia/",
    fuente: "Sumando Voces",
    contenido: [
      "SEMTA inició la producción de verduras de forma agroecológica, limpia y libre de pesticidas en su Centro de Capacitación y Experimentación Agroecológica en Achocalla, con sede en el Valle de Achocalla, zona Mullacani.",
      '"Esta iniciativa nació en la pandemia. Introdujimos el kale porque queríamos darle a la sociedad algo útil: una comida saludable, nutritiva y que fortalece el organismo", manifestó Daniel Poca, director ejecutivo de SEMTA.',
      'Los productos de SEMTA ya han llegado a las estanterías de supermercados como Hipermaxi, algunos bajo la marca "Casa de Campo Achocalla". Se ofrece kale, zanahoria rallada, repollo picado (coleslaw), lechuga, acelga y espinaca. "Nuestra producción es limpia. Incluso el agua que utilizamos viene de una captación propia", destacó Poca.',
      "Actualmente se producen 200 paquetes de 300 gr de verduras picadas por semana, distribuidos los martes y sábados. La organización tiene planes para habilitar puntos de entrega directa en la ciudad y participar en ferias como Ecotambo, Rodríguez y Sopocachi.",
    ],
  },
];

export default noticias;
