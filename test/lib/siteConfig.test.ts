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
    expect(contacto.telefono).not.toBe(""); // un campo vacío cae al valor base
    expect(numeroWhatsApp(contacto)).toBe("59170000000");
    expect(redes.map((r) => r.name)).toEqual(["Facebook"]); // solo activas y con enlace real
  });

  it("sin datos no publica redes falsas", async () => {
    expect((await getSiteConfig()).redes).toEqual([]);
  });
});
