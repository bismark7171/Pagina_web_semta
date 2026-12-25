/**
 * test/components/Layout.test.tsx
 * Smoke tests de los componentes de layout:
 * Header, MobileDrawer, Footer, AyudaRapida.
 */

import { beforeEach, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import Header from "@/components/layout/Header";
import { MobileDrawer } from "@/components/layout/MobileDrawer";
import Footer from "@/components/layout/Footer";
import AyudaRapida from "@/components/layout/AyudaRapida";
import { buscarAyuda, charlaAyuda, respuestasAyuda } from "@/data/ayudaRapida";
import { BackToTop, avancePagina } from "@/components/layout/BackToTop";
import { esPaginaActual } from "@/components/layout/EnlacePie";
import { headerCta } from "@/data/menuItems";

const enviarConsulta = vi.hoisted(() => vi.fn());
vi.mock("@/app/actions/contactActions", () => ({ enviarMensajeContacto: enviarConsulta }));

vi.mock("@/lib/firebase", () => ({
  adminGetConfigSitio: vi.fn().mockResolvedValue({ contacto: null, redes: null }),
  getConfigSitio: vi.fn().mockResolvedValue({ contacto: null, redes: null }),
}));

describe("Header", () => {
  it("renderiza sin errores", () => {
    const { container } = render(<Header />);
    expect(container).toBeTruthy();
  });

  it("muestra la navegación principal", () => {
    render(<Header />);
    expect(screen.getByLabelText("Principal")).toBeInTheDocument();
  });

  it("muestra el botón de abrir menú en móvil", () => {
    render(<Header />);
    expect(screen.getByLabelText("Abrir menú")).toBeInTheDocument();
  });

  it("el CTA del header mantiene el enlace de headerCta", () => {
    render(<Header />);
    const ctaLinks = screen.getAllByText(headerCta.label);
    expect(ctaLinks.length).toBeGreaterThan(0);
    expect(ctaLinks[0].closest("a")).toHaveAttribute("href", headerCta.href);
  });

  it("marca la página actual en verde fuerte y lo avisa a lectores de pantalla", () => {
    render(<Header />); // la ruta simulada es "/"
    const nav = screen.getByLabelText("Principal");
    const inicio = within(nav).getByRole("link", { name: "Inicio" });
    expect(inicio).toHaveAttribute("aria-current", "page");
    expect(inicio).toHaveClass("bg-primary", "text-on-primary");
    expect(within(nav).getByRole("link", { name: "Noticias" })).not.toHaveAttribute("aria-current");
  });

  it("Contáctanos va en verde claro para no confundirse con la opción activa", () => {
    render(<Header />);
    const cta = screen.getByRole("link", { name: headerCta.label });
    expect(cta).toHaveClass("bg-primary/15");
    expect(cta).not.toHaveClass("bg-primary");
  });
});

describe("MobileDrawer", () => {
  it("cerrado no muestra la navegación móvil", () => {
    render(<MobileDrawer open={false} onClose={vi.fn()} />);
    expect(screen.queryByLabelText("Principal móvil")).toBeNull();
  });

  it("abierto muestra la navegación móvil", () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />);
    expect(screen.getAllByLabelText("Principal móvil")).toBeTruthy();
  });

  it("abierto muestra el botón de cerrar", () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />);
    expect(screen.getAllByLabelText("Cerrar menú").length).toBeGreaterThan(0);
  });

  it("abierto mantiene el CTA", () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />);
    expect(screen.getAllByText(headerCta.label).length).toBeGreaterThan(0);
  });

  it("abierto marca la página actual y Contáctanos va en verde claro", () => {
    render(<MobileDrawer open={true} onClose={vi.fn()} />);
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: headerCta.label })).toHaveClass("bg-primary/15");
  });

  it("llama onClose al presionar cerrar", () => {
    const onClose = vi.fn();
    render(<MobileDrawer open={true} onClose={onClose} />);
    fireEvent.click(screen.getAllByLabelText("Cerrar menú")[0]);
    expect(onClose).toHaveBeenCalled();
  });
});

describe("Footer", () => {
  it("renderiza sin errores", async () => {
    const { container } = render(await Footer());
    expect(container).toBeTruthy();
  });

  it("muestra el logo SEMTA", async () => {
    render(await Footer());
    expect(screen.getByAltText("Logo SEMTA")).toBeInTheDocument();
    expect(screen.getByText(/SEMTA - Servicios Múltiples/i)).toBeInTheDocument();
  });

  it("acredita a AmsiX como desarrollador, con enlace a su sitio", async () => {
    render(await Footer());
    const enlace = screen.getByRole("link", { name: /Desarrollado por AmsiX Media Solution/ });
    expect(enlace).toHaveAttribute("href", "https://www.amsix.es/");
    expect(enlace).toHaveAttribute("target", "_blank");
    expect(enlace).toHaveAttribute("rel", "noopener noreferrer");
    expect(enlace.querySelector("img")).toHaveAttribute("src", "/logos/amsix-blanco.png");
  });

  it("muestra el subheading", async () => {
    render(await Footer());
    expect(screen.getByText(/fortaleciendo la resiliencia agroecológica/)).toBeInTheDocument();
  });

  it("tiene enlace a privacidad", async () => {
    render(await Footer());
    const link = screen.getAllByRole("link").find((l) => l.getAttribute("href") === "/privacidad");
    expect(link).toBeTruthy();
  });

  it("tiene enlace a transparencia", async () => {
    render(await Footer());
    const link = screen
      .getAllByRole("link")
      .find((l) => l.getAttribute("href") === "/transparencia");
    expect(link).toBeTruthy();
  });
});

describe("AyudaRapida (chat de ayuda local)", () => {
  const contacto = {
    telefono: "",
    whatsapp: "",
    email: "info@semta.org.bo",
    direccion: "Calle Prueba 123",
    ciudad: "La Paz",
    horario: "Lun - Vie: 08:30 a 17:30",
    mapaUrl: "",
  };
  const respuestas = respuestasAyuda(contacto);
  const abrir = () => fireEvent.click(screen.getByRole("button", { name: "Abrir ayuda" }));
  // Cada respuesta llega tras el aviso "escribiendo…", como en un chat real.
  const esperarRespuesta = () => waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  const escribir = async (texto: string) => {
    fireEvent.change(screen.getByLabelText("Escriba su consulta"), { target: { value: texto } });
    fireEvent.click(screen.getByRole("button", { name: "Preguntar" }));
    await esperarRespuesta();
  };
  const tocar = async (nombre: string) => {
    fireEvent.click(screen.getByRole("button", { name: nombre }));
    await esperarRespuesta();
  };

  beforeEach(() => enviarConsulta.mockReset());

  it("invita una sola vez por visita y la invitación abre el chat", async () => {
    sessionStorage.clear();
    const { unmount } = render(
      <AyudaRapida retrasoMs={5} invitacionMs={5} respuestas={respuestas} numero="" email="" />,
    );
    const invitacion = await screen.findByRole("button", { name: /¿Tiene alguna duda\?/ });
    fireEvent.click(invitacion);
    expect(screen.getByRole("dialog", { name: "Ayuda SEMTA" })).toBeInTheDocument();
    expect(screen.queryByText("¿Tiene alguna duda?")).toBeNull();
    unmount();

    // En la siguiente página de la misma visita ya no vuelve a aparecer.
    render(
      <AyudaRapida retrasoMs={5} invitacionMs={5} respuestas={respuestas} numero="" email="" />,
    );
    await new Promise((r) => setTimeout(r, 30));
    expect(screen.queryByText("¿Tiene alguna duda?")).toBeNull();
  });

  it("la invitación se puede cerrar sin abrir el chat", async () => {
    sessionStorage.clear();
    render(
      <AyudaRapida retrasoMs={5} invitacionMs={5} respuestas={respuestas} numero="" email="" />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Cerrar invitación" }));
    expect(screen.queryByText("¿Tiene alguna duda?")).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("cerrado solo muestra el botón Ayuda", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="59179199735" email="" />);
    expect(screen.getByRole("button", { name: "Abrir ayuda" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("saluda y ofrece las preguntas más comunes", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    expect(screen.getByText(/Le damos la bienvenida a la ayuda de SEMTA/)).toBeInTheDocument();
    expect(screen.getByLabelText("Escriba su consulta")).toHaveFocus();
    const destacadas = respuestas.filter((r) => r.destacada);
    for (const r of destacadas)
      expect(screen.getByRole("button", { name: r.pregunta })).toBeInTheDocument();
  });

  it("conversa como un chat: muestra lo escrito, avisa que está escribiendo y luego responde", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    fireEvent.change(screen.getByLabelText("Escriba su consulta"), { target: { value: "hola" } });
    fireEvent.click(screen.getByRole("button", { name: "Preguntar" }));
    expect(screen.getByText("hola")).toBeInTheDocument();
    expect(screen.getByRole("status", { name: "La ayuda está escribiendo" })).toBeInTheDocument();
    expect(screen.getByText("Escribiendo…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Preguntar" })).toBeDisabled();
    expect(await screen.findByText(/Es un gusto saludarle/)).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByText("Respuestas al instante")).toBeInTheDocument();
  });

  it("al tocar una pregunta responde y muestra el camino", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    await tocar("¿Cómo reservo un espacio?");
    expect(screen.getByText(/el asistente le guía paso a paso/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Ir a Reservas/ })).toHaveAttribute(
      "href",
      "/reservas",
    );
  });

  it("entiende lo escrito con o sin tildes y sugiere otras respuestas", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    await escribir("cuanto cuesta el hospedaje?");
    expect(screen.getByText("cuanto cuesta el hospedaje?")).toBeInTheDocument();
    expect(screen.getByText(/precios de referencia/)).toBeInTheDocument();
    expect(screen.getByText("También puede servirle:")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "¿Tienen hospedaje y comida?" })).toBeInTheDocument();
    expect(screen.getByLabelText("Escriba su consulta")).toHaveValue("");
  });

  it("dirección y horario salen de Configuración web", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    await escribir("¿En qué horario atienden?");
    expect(
      screen.getByText(
        /Nuestra oficina está en Calle Prueba 123, La Paz\. Horario de atención: Lun - Vie: 08:30 a 17:30\./,
      ),
    ).toBeInTheDocument();
  });

  it("si no sabe la respuesta lo dice y permite enviar la consulta a SEMTA", async () => {
    enviarConsulta.mockResolvedValue({ success: true });
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    await escribir("xyzabc");
    expect(screen.getByText(/no encontramos una respuesta para su consulta/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Enviar mi consulta/ }));
    expect(screen.getByLabelText("Su nombre")).toHaveFocus();
    fireEvent.change(screen.getByLabelText("Su nombre"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Su correo electrónico"), {
      target: { value: "ana@correo.bo" },
    });
    fireEvent.change(screen.getByLabelText("Su consulta"), {
      target: { value: "¿Atienden sábados?" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Enviar consulta" }));
    expect(await screen.findByText(/Su consulta fue enviada correctamente/)).toBeInTheDocument();
    expect(enviarConsulta).toHaveBeenCalledWith({
      nombre: "Ana",
      email: "ana@correo.bo",
      mensaje: "¿Atienden sábados?",
      telefono: "",
      asunto: "Consulta desde la Ayuda del sitio web",
      sitioWeb: "",
      tiempoMs: expect.any(Number),
    });
  });

  it("si el envío falla muestra el motivo y conserva lo escrito", async () => {
    enviarConsulta.mockResolvedValue({
      success: false,
      error: "Espera un minuto antes de volver a enviar.",
    });
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Escribir a SEMTA" }));
    fireEvent.change(screen.getByLabelText("Su nombre"), { target: { value: "Ana" } });
    fireEvent.change(screen.getByLabelText("Su correo electrónico"), {
      target: { value: "ana@correo.bo" },
    });
    fireEvent.change(screen.getByLabelText("Su consulta"), { target: { value: "Hola" } });
    fireEvent.click(screen.getByRole("button", { name: "Enviar consulta" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Espera un minuto");
    expect(screen.getByLabelText("Su nombre")).toHaveValue("Ana");
    fireEvent.click(screen.getByRole("button", { name: "Volver" }));
    expect(screen.getByLabelText("Escriba su consulta")).toBeInTheDocument();
  });

  it("responde los saludos con cortesía y muestra las consultas frecuentes", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    await escribir("hola");
    expect(screen.getByText(/¡Hola! Es un gusto saludarle/)).toBeInTheDocument();
    expect(screen.queryByText(/no encontramos una respuesta/)).toBeNull();
    expect(screen.getByRole("button", { name: "¿Cómo reservo un espacio?" })).toBeInTheDocument();
    await escribir("muchas gracias");
    expect(screen.getByText(/Es un gusto ayudarle/)).toBeInTheDocument();
  });

  it("si piden hablar con una persona ofrece enviar la consulta", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    await escribir("quiero hablar con una persona");
    expect(screen.getByText(/una persona del equipo de SEMTA le responderá/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Enviar mi consulta/ }));
    expect(screen.getByLabelText("Su nombre")).toBeInTheDocument();
  });

  it("si no entiende, ofrece igual las consultas frecuentes y después de responder permite ver otras", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    await escribir("xyzabc");
    expect(screen.getByRole("button", { name: "¿Cómo se paga la reserva?" })).toBeInTheDocument();
    await tocar("¿Cómo verifico un certificado?");
    await tocar("Ver otras consultas");
    expect(screen.getByText(/Estas son las consultas más frecuentes/)).toBeInTheDocument();
  });

  it("para hablar con una persona usa el WhatsApp de SEMTA o, si no hay, el correo", () => {
    const { unmount } = render(
      <AyudaRapida
        retrasoMs={5}
        respuestas={respuestas}
        numero="59179199735"
        email="info@semta.org.bo"
      />,
    );
    abrir();
    expect(screen.getByRole("link", { name: /WhatsApp/ }).getAttribute("href")).toMatch(
      /^https:\/\/wa\.me\/59179199735\?text=/,
    );
    unmount();
    render(
      <AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="info@semta.org.bo" />,
    );
    abrir();
    expect(screen.getByRole("link", { name: /Correo/ })).toHaveAttribute(
      "href",
      "mailto:info@semta.org.bo",
    );
  });

  it("empezar de nuevo, cerrar con Escape y al seguir un enlace", async () => {
    render(<AyudaRapida retrasoMs={5} respuestas={respuestas} numero="" email="" />);
    abrir();
    await escribir("certificado");
    fireEvent.click(screen.getByRole("button", { name: "Empezar de nuevo" }));
    expect(screen.queryByText("certificado")).toBeNull();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("button", { name: "Abrir ayuda" })).toHaveFocus();

    abrir();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar ayuda" }));
    expect(screen.queryByRole("dialog")).toBeNull();

    abrir();
    await tocar("¿Cómo verifico un certificado?");
    fireEvent.click(screen.getByRole("link", { name: /Verificar certificado/ }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("buscarAyuda (búsqueda local)", () => {
  const respuestas = respuestasAyuda({
    telefono: "",
    whatsapp: "",
    email: "",
    direccion: "",
    ciudad: "",
    horario: "",
    mapaUrl: "",
  });
  const primera = (t: string) => buscarAyuda(t, respuestas)[0]?.id;

  it.each([
    ["Quiero alquilar el auditorio", "reservar"],
    ["como pago con QR?", "pago"],
    ["¿Cuánto cuesta?", "precios"],
    ["ya reservé y no me confirman", "estado"],
    ["¿Se puede llevar mascotas?", "normas"],
    ["como llego a Achocalla", "casa"],
    ["horario de atención", "ubicacion"],
    ["verificar mi diploma", "certificado"],
    ["talleres de capacitación", "cursos"],
    ["practicas para estudiantes", "pasantias"],
    ["descargar un manual en PDF", "biblioteca"],
    ["proyectos de riego", "proyectos"],
    ["novedades", "noticias"],
  ])("“%s” → %s", (texto, id) => {
    expect(primera(texto)).toBe(id);
  });

  it.each([
    ["Hola", "saludo", /^¡Hola!/],
    ["buenos días", "saludo", /^¡Buenos días!/],
    ["Buenas tardes!!", "saludo", /^¡Buenas tardes!/],
    ["gracias", "gracias", /gusto ayudarle/],
    ["chau", "despedida", /excelente día/],
    ["ayuda", "menu", /consultas más frecuentes/],
    ["ok", "menu", /consultas más frecuentes/],
    ["necesito un asesor", "persona", /persona del equipo/],
  ])("cortesía: “%s” → %s", (texto, tipo, frase) => {
    const c = charlaAyuda(texto);
    expect(c?.tipo).toBe(tipo);
    expect(c?.texto).toMatch(frase);
  });

  it("una consulta real no se confunde con cortesía", () => {
    expect(charlaAyuda("¿Para cuántas personas es el auditorio?")).toBeNull();
    expect(charlaAyuda("holanda")).toBeNull();
    expect(primera("hola, ¿cómo reservo la sala?")).toBe("reservar");
  });

  it("saludos o palabras sueltas sin sentido no dan respuestas falsas", () => {
    expect(buscarAyuda("hola buenas tardes", respuestas)).toEqual([]);
    expect(buscarAyuda("??", respuestas)).toEqual([]);
    expect(buscarAyuda("xyzabc", respuestas)).toEqual([]);
  });

  it("sin datos de contacto no inventa dirección y cada respuesta lleva a una página real", () => {
    expect(respuestas.find((r) => r.id === "ubicacion")?.respuesta).toBe(
      "En Contacto tiene el mapa, los teléfonos y el correo de SEMTA.",
    );
    const paginas = [
      "/reservas",
      "/casa-semta",
      "/casa-semta#precios-casa",
      "/contacto",
      "/verificar-certificado",
      "/cursos",
      "/pasantias",
      "/biblioteca",
      "/proyectos",
      "/noticias",
    ];
    for (const r of respuestas) {
      expect(paginas).toContain(r.enlace.href);
      expect(r.respuesta.length).toBeGreaterThan(30);
    }
  });
});

describe("BackToTop", () => {
  it("no aparece sin scroll", () => {
    render(<BackToTop />);
    expect(screen.queryByLabelText("Volver al inicio de la página")).not.toBeInTheDocument();
  });

  it("aparece al hacer scroll", () => {
    Object.defineProperty(window, "scrollY", { value: 500, configurable: true });
    render(<BackToTop />);
    fireEvent.scroll(window);
    expect(screen.getByLabelText("Volver al inicio de la página")).toBeInTheDocument();
  });

  it("el anillo y el aviso muestran cuánto de la página se recorrió", () => {
    Object.defineProperty(window, "scrollY", { value: 1000, configurable: true });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 2768,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", { value: 768, configurable: true });
    const { container } = render(<BackToTop />);
    fireEvent.scroll(window);
    expect(container.querySelector("[data-avance]")).toHaveAttribute("data-avance", "50");
    expect(screen.getByText("Volver arriba · 50%")).toBeInTheDocument();
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 0,
      configurable: true,
    });
  });

  it("calcula el avance entre 0 y 100", () => {
    expect(avancePagina(0, 2000, 1000)).toBe(0);
    expect(avancePagina(250, 2000, 1000)).toBe(25);
    expect(avancePagina(5000, 2000, 1000)).toBe(100);
    expect(avancePagina(0, 800, 1000)).toBe(100); // página sin scroll
  });
});

describe("Pie de página: página actual", () => {
  it("reconoce la página y sus subpáginas, no las parecidas ni las anclas", () => {
    expect(esPaginaActual("/proyectos", "/proyectos")).toBe(true);
    expect(esPaginaActual("/proyectos/riego-quime", "/proyectos")).toBe(true);
    expect(esPaginaActual("/proyectos-viejos", "/proyectos")).toBe(false);
    expect(esPaginaActual("/", "/#agroecologia")).toBe(false);
    expect(esPaginaActual("/noticias", "/")).toBe(false);
  });

  it("en el inicio ningún enlace del pie se marca como actual", async () => {
    render(await Footer());
    const pie = screen.getByRole("contentinfo");
    expect(within(pie).queryAllByRole("link", { current: "page" })).toHaveLength(0);
  });
});
