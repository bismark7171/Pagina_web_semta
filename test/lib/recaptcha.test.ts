import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.unmock("@/lib/recaptcha");

type Modulo = typeof import("@/lib/recaptcha");
let modulo: Modulo;

beforeEach(async () => {
  vi.resetModules();
  document.head.querySelectorAll("script").forEach((s) => s.remove());
  delete window.grecaptcha;
  modulo = await import("@/lib/recaptcha");
});
afterEach(() => {
  vi.useRealTimers();
  delete window.grecaptcha;
});

/** Simula que el script de Google terminó de cargar. */
function googleCargado(execute = vi.fn(async () => "token-de-google")) {
  window.grecaptcha = { ready: (listo) => listo(), execute };
  document.head.querySelector("script")!.dispatchEvent(new Event("load"));
  return execute;
}

describe("reCAPTCHA v3 del sitio", () => {
  it("carga el script de Google una sola vez, con la clave pública", async () => {
    const primera = modulo.tokenRecaptcha("chat");
    const segunda = modulo.tokenRecaptcha("voz");
    const scripts = document.head.querySelectorAll("script");
    expect(scripts).toHaveLength(1);
    expect(scripts[0]!.src).toBe(
      `https://www.google.com/recaptcha/api.js?render=${modulo.RECAPTCHA_SITE_KEY}`,
    );
    const execute = googleCargado();
    expect(await primera).toBe("token-de-google");
    expect(await segunda).toBe("token-de-google");
    expect(execute).toHaveBeenCalledWith(modulo.RECAPTCHA_SITE_KEY, { action: "chat" });
    expect(execute).toHaveBeenCalledWith(modulo.RECAPTCHA_SITE_KEY, { action: "voz" });
  });

  it("solo usa la clave pública del sitio (6L…), nunca la secreta", () => {
    expect(modulo.RECAPTCHA_SITE_KEY).toMatch(/^6L[\w-]{38}$/);
    expect(process.env.RECAPTCHA_SECRET_KEY ?? "").not.toBe(modulo.RECAPTCHA_SITE_KEY);
  });

  it("si Google no carga devuelve null y reintenta en el siguiente mensaje", async () => {
    const token = modulo.tokenRecaptcha("chat");
    document.head.querySelector("script")!.dispatchEvent(new Event("error"));
    expect(await token).toBeNull();

    const reintento = modulo.tokenRecaptcha("chat");
    // El script fallido se quitó: solo queda el nuevo intento.
    expect(document.head.querySelectorAll("script")).toHaveLength(1);
    googleCargado();
    expect(await reintento).toBe("token-de-google");
  });

  it("si Google tarda más de 8 s no deja el chat colgado", async () => {
    vi.useFakeTimers();
    const token = modulo.tokenRecaptcha("voz");
    await vi.advanceTimersByTimeAsync(8000);
    expect(await token).toBeNull();
  });
});
