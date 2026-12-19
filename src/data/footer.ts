/**
 * src/data/footer.ts
 * Enlaces, datos de contacto y estructura de navegación para el pie de página.
 */

export const footerColumns = [
  {
    title: "Institución",
    links: [
      { label: "Quiénes Somos", href: "/nosotros" },
      { label: "Proyectos en Territorio", href: "/proyectos" },
      { label: "Transparencia y Cuentas", href: "/transparencia" },
      { label: "Casa de Campo Achocalla", href: "/casa-semta" },
      { label: "Pasantías 340h", href: "/pasantias" },
    ],
  },
  {
    title: "Servicios y Recursos",
    links: [
      { label: "Biblioteca Digital", href: "/biblioteca" },
      { label: "Cursos y Certificaciones", href: "/cursos" },
      { label: "Verificar Certificado QR", href: "/verificar-certificado" },
      { label: "Actividades y talleres", href: "/noticias#agenda" },
      { label: "Reservar Espacios", href: "/reservas" },
    ],
  },
  {
    title: "Comunidad y Contacto",
    links: [
      { label: "Noticias y Novedades", href: "/noticias" },
      { label: "Escríbenos", href: "/contacto" },
      { label: "Política de Privacidad", href: "/privacidad" },
    ],
  },
];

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
