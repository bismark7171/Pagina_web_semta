import { describe, expect, it, vi } from "vitest";

// siteConfig importa Firebase; aquí solo se prueba lógica pura.
vi.mock("@/lib/firebase", () => ({
  adminGetConfigSitio: async () => ({ contacto: null, redes: null }),
  getConfigSitio: async () => ({ contacto: null, redes: null }),
}));
import { normalizarMayusculas } from "@/lib/textFormat";
import { numeroWhatsApp } from "@/lib/siteConfig";
import {
  casaSemtaFaq,
  casaSemtaHistoria,
  casaSemtaServicios,
  casaSemtaTarifas,
} from "@/data/casaSemta";
import type { ConfigContacto } from "@/lib/firebase/configWebService";

const contacto = (whatsapp: string, telefono = ""): ConfigContacto =>
  ({ whatsapp, telefono }) as ConfigContacto;

describe("normalizarMayusculas", () => {
  it("pasa un texto todo en mayúsculas a frase normal", () => {
    expect(
      normalizarMayusculas("ELEVAR LA CALIDAD DEL SERVICIO EDUCATIVO. MEJORAR LAS VIVIENDAS"),
    ).toBe("Elevar la calidad del servicio educativo. Mejorar las viviendas");
  });

  it("conserva las siglas conocidas", () => {
    expect(normalizarMayusculas("PROYECTO EJECUTADO POR SEMTA CON APOYO DE LA FAO")).toBe(
      "Proyecto ejecutado por SEMTA con apoyo de la FAO",
    );
  });

  it("no toca un texto normal ni uno corto", () => {
    expect(normalizarMayusculas("Se mejoró el riego en 12 comunidades.")).toBe(
      "Se mejoró el riego en 12 comunidades.",
    );
    expect(normalizarMayusculas("ONG SEMTA")).toBe("ONG SEMTA");
  });

  it("respeta números y signos", () => {
    expect(normalizarMayusculas("EL RENDIMIENTO SUBIO EN 29% RESPECTO AL AÑO ANTERIOR")).toBe(
      "El rendimiento subio en 29% respecto al año anterior",
    );
  });
});

describe("numeroWhatsApp (enlaces wa.me)", () => {
  it("agrega el código de Bolivia a un celular local de 8 dígitos", () => {
    expect(numeroWhatsApp(contacto("79199735"))).toBe("59179199735");
    expect(numeroWhatsApp(contacto("791 99 735"))).toBe("59179199735");
  });

  it("no duplica el código si ya viene completo", () => {
    expect(numeroWhatsApp(contacto("+591 79199735"))).toBe("59179199735");
  });

  it("usa el teléfono si no hay WhatsApp y no inventa un número", () => {
    expect(numeroWhatsApp(contacto("", "+591 2 2412345"))).toBe("59122412345");
    expect(numeroWhatsApp(contacto(""))).toBe("");
  });
});

describe("Casa SEMTA: contenido del director", () => {
  const texto = casaSemtaFaq.map((f) => `${f.pregunta} ${f.respuesta}`).join(" ");

  it("incluye normas, pago, seguridad, actividades, historia y canales", () => {
    expect(texto).toMatch(/prohibido el consumo de bebidas alcohólicas/i);
    expect(texto).toMatch(/50%/);
    expect(texto).toMatch(/cámaras en el ingreso/i);
    // Las actividades ya se describen en los servicios, no se repiten en las preguntas.
    expect(JSON.stringify(casaSemtaServicios)).toMatch(/carpas solares/i);
    expect(casaSemtaHistoria).toMatch(/1986/);
    expect(texto).toMatch(/79199735/);
  });

  it("reserva y pago van en una sola pregunta y los precios en un solo lugar", () => {
    expect(casaSemtaFaq.filter((f) => /paga|reserv/i.test(f.pregunta))).toHaveLength(1);
    expect(casaSemtaTarifas.map((t) => t.precio)).toEqual(["Bs 50", "Bs 20", "Bs 97"]);
  });

  it("las preguntas no se repiten (cada una es la clave de su tarjeta)", () => {
    const preguntas = casaSemtaFaq.map((f) => f.pregunta);
    expect(new Set(preguntas).size).toBe(preguntas.length);
  });
});
