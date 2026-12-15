import type { INavItem } from "@/types";

export const menuItems: INavItem[] = [
  { label: "Inicio", href: "/" },
  { label: "Proyectos", href: "/proyectos" },
  {
    label: "Líneas de Acción",
    href: "/#lineas-de-accion",
    children: [
      { label: "Seguridad Hídrica", href: "/#agua-riego" },
      { label: "Agroecología", href: "/#agroecologia" },
      { label: "Tecnologías Solares", href: "/#energias-renovables" },
      { label: "Gobernanza de Mujeres", href: "/#liderazgo-mujeres" },
    ],
  },
  {
    label: "Casa de Campo Achocalla",
    href: "/casa-semta",
    children: [
      { label: "Central Achocalla", href: "/casa-semta" },
      { label: "Reservar espacios", href: "/reservas" },
    ],
  },
  { label: "Biblioteca", href: "/biblioteca" },
  {
    label: "Formación",
    href: "/cursos",
    children: [
      { label: "Cursos y Certificaciones", href: "/cursos" },
      { label: "Verificar Certificado", href: "/verificar-certificado" },
      { label: "Pasantías 340h", href: "/pasantias" },
    ],
  },
  {
    label: "Noticias",
    href: "/noticias",
  },
  {
    label: "Nosotros",
    href: "/nosotros",
    children: [
      { label: "Historia y Equipo", href: "/nosotros" },
      { label: "Transparencia y Finanzas", href: "/transparencia" },
    ],
  },
];

/** Acceso al sistema central de SEMTA (app de administración). Una sola fuente para barra y menú móvil. */
export const headerLogin = {
  label: "Iniciar sesión",
  href: process.env.NEXT_PUBLIC_SISTEMA_LOGIN_URL || "https://semta-f5c29.web.app/login",
  /** El sistema central es otra aplicación: se abre en pestaña nueva. */
  target: "_blank" as const,
};

export const headerCta = {
  label: "Contáctanos",
  href: "/contacto",
};
