import { beforeEach, describe, expect, it, vi } from "vitest";

const admin = vi.fn();
const publica = vi.fn();
vi.mock("@/lib/firebase", () => ({
  adminGetConfigSitio: () => admin(),
  getConfigSitio: () => publica(),
}));

import { getSiteConfig, numeroWhatsApp } from "@/lib/siteConfig";

const red = (activo: boolean, url: string) => ({ activo, url, icono: "" });
const vacio = { contacto: null, redes: null };

describe("getSiteConfig (configuración editable en SEMTA)", () => {
  beforeEach(() => {
    admin.mockReset().mockResolvedValue(vacio);
    publica.mockReset().mockResolvedValue(vacio);
  });

  it("usa la lectura pública si el Admin SDK no devuelve datos", async () => {
    publica.mockResolvedValue({
      contacto: { email: "nuevo@semta.org.bo", telefono: "", whatsapp: "+591 7000-0000" },
      redes: {
        facebook: red(true, "https://facebook.com/x"),
        youtube: red(false, "https://youtube.com/x"),
        instagram: red(true, "#"),
        linkedin: red(true, ""),
        twitter: red(false, ""),
        tiktok: red(false, ""),
      },
    });

    const { contacto, redes } = await getSiteConfig();

    expect(contacto.email).toBe("nuevo@semta.org.bo");
    expect(contacto.direccion).not.toBe(""); // un campo vacío cae al valor base
    expect(contacto.telefono).toBe(""); // ya no hay teléfono de ejemplo de respaldo
    expect(numeroWhatsApp(contacto)).toBe("59170000000");
    expect(redes.map((r) => r.name)).toEqual(["Facebook"]); // solo activas y con enlace real
  });

  it("sin datos no publica redes falsas", async () => {
    const config = await getSiteConfig();
    expect(config.redes).toEqual([]);
    expect(config.redesDefinidas).toBe(false); // el pie puede usar su respaldo
  });

  it("si SEMTA desactiva todas las redes, quedan vacías y definidas (sin respaldo)", async () => {
    admin.mockResolvedValue({
      contacto: null,
      redes: {
        facebook: red(false, "https://facebook.com/x"),
        youtube: red(false, ""),
        instagram: red(false, ""),
        linkedin: red(false, ""),
        twitter: red(false, ""),
        tiktok: red(false, ""),
      },
    });

    const config = await getSiteConfig();

    expect(config.redes).toEqual([]);
    expect(config.redesDefinidas).toBe(true);
  });
});
