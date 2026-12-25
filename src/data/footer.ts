/**
 * src/data/footer.ts
 * Enlaces, datos de contacto y estructura de navegación para el pie de página.
 */

export const footerColumns = [
  {
    title: "Institución",
    links: [
      { label: "Quiénes Somos", href: "/nosotros" },
      { label: "Proyectos", href: "/proyectos" },
      { label: "Noticias", href: "/noticias" },
      { label: "Transparencia", href: "/transparencia" },
      { label: "Pasantías 340h", href: "/pasantias" },
    ],
  },
  {
    title: "Servicios",
    links: [
      { label: "Casa de Campo", href: "/casa-semta" },
      { label: "Reservar Espacios", href: "/reservas" },
      { label: "Cursos", href: "/cursos" },
      { label: "Verificar Certificado", href: "/verificar-certificado" },
      { label: "Biblioteca Digital", href: "/biblioteca" },
    ],
  },
];

/** Enlaces legales: van una sola vez, en la barra inferior. */
export const footerLegal = [{ label: "Política de Privacidad", href: "/privacidad" }];

/** Crédito de desarrollo del sitio, en la barra inferior del pie de página. */
export const footerDesarrollador = {
  nombre: "AmsiX Media Solution",
  href: "https://www.amsix.es/",
  logo: "/logos/amsix-blanco.png",
  ancho: 364,
  alto: 120,
};

export const footerContact: Pick<
  import("@/lib/firebase/configWebService").ConfigContacto,
  "direccion" | "telefono" | "email"
> &
  Partial<import("@/lib/firebase/configWebService").ConfigContacto> = {
  direccion: "Av. Ecuador 2450, Sopocachi, La Paz - Bolivia",
  telefono: "",
  whatsapp: "79199735",
  email: "info@semta.org.bo",
};

export const footerData = {
  heading: "SEMTA - Servicios Múltiples de Tecnologías Apropiadas",
  subheading:
    "Organización no gubernamental boliviana sin fines de lucro con Personería Jurídica reconocida. Trabajamos desde 1982 junto a comunidades andinas y valles en agroecología, microriego y tecnologías apropiadas.",
  columns: footerColumns,
  contact: footerContact,
};

export default footerColumns;
