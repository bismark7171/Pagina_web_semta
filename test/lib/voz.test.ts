/**
 * Qué se lee en voz alta al hablar con el asistente del chat de reservas, y con qué voz.
 */
import { describe, expect, it } from "vitest";
import { elegirVoz, partesParaVoz, textoParaVoz, vozReservaRegistrada } from "@/lib/voz";

const voz = (lang: string) => ({ lang, name: lang }) as SpeechSynthesisVoice;

describe("textoParaVoz", () => {
  it("quita emojis, viñetas, enlaces y símbolos, y separa las líneas con pausas", () => {
    expect(
      textoParaVoz(
        "👋 Hola, soy el asistente\n\n• Su nombre\n- El espacio\n**Ver** https://semta.bo/x",
      ),
    ).toBe("Hola, soy el asistente. Su nombre. El espacio. Ver.");
  });

  it("deja los números y la puntuación", () => {
    expect(textoParaVoz("Total a pagar: Bs. 300\n¿Podría indicarlos?")).toBe(
      "Total a pagar: Bs. 300. ¿Podría indicarlos?",
    );
  });
});

describe("partesParaVoz", () => {
  it("parte los textos largos en frases sin perder nada", () => {
    const largo = Array.from({ length: 12 }, (_, i) => `Esta es la frase número ${i + 1}.`).join(
      " ",
    );
    const partes = partesParaVoz(largo, 80);
    expect(partes.length).toBeGreaterThan(1);
    expect(partes.every((p) => p.length <= 80)).toBe(true);
    expect(partes.join(" ")).toBe(largo);
  });

  it("un texto corto va en una sola parte", () => {
    expect(partesParaVoz("Hola.")).toEqual(["Hola."]);
  });
});

describe("elegirVoz", () => {
  it("prefiere acento latino", () => {
    expect(elegirVoz([voz("es-ES"), voz("en-US"), voz("es-US")])?.lang).toBe("es-US");
    expect(elegirVoz([voz("es_MX"), voz("es-ES")])?.lang).toBe("es_MX");
    expect(elegirVoz([voz("es-ES"), voz("es-AR")])?.lang).toBe("es-AR");
  });

  it("prefiere la voz que suena natural (Edge, Google, Siri mejorada) a la robótica", () => {
    const v = (lang: string, name: string) => ({ lang, name }) as SpeechSynthesisVoice;
    // Chrome en Windows: la de Google suena humana; la de Microsoft local, a robot
    expect(
      elegirVoz([
        v("es-MX", "Microsoft Sabina - Spanish (Mexico)"),
        v("es-US", "Google español de Estados Unidos"),
      ])?.name,
    ).toBe("Google español de Estados Unidos");
    // Edge: entre voces de Bolivia, la "Natural"
    expect(
      elegirVoz([
        v("es-BO", "Microsoft Marcelo - Spanish (Bolivia)"),
        v("es-BO", "Microsoft Sofia Online (Natural) - Spanish (Bolivia)"),
      ])?.name,
    ).toBe("Microsoft Sofia Online (Natural) - Spanish (Bolivia)");
    // iPhone: la mejorada antes que la compacta
    expect(
      elegirVoz([v("es-MX", "Paulina (compact)"), v("es-MX", "Paulina (Mejorada)")])?.name,
    ).toBe("Paulina (Mejorada)");
  });

  it("si solo hay español de España usa esa; sin español, ninguna", () => {
    expect(elegirVoz([voz("en-US"), voz("es-ES")])?.lang).toBe("es-ES");
    expect(elegirVoz([voz("en-US")])).toBeUndefined();
  });
});

describe("vozReservaRegistrada", () => {
  it("dice el total y el paso siguiente en el chat", () => {
    const texto = vozReservaRegistrada(300, true);
    expect(texto).toMatch(/300 bolivianos/);
    expect(texto).toMatch(/código QR que aparece en el chat/);
    expect(texto).toMatch(/botón del clip/);
  });

  it("sin total ni QR explica que SEMTA enviará los datos de pago", () => {
    const texto = vozReservaRegistrada(undefined, false);
    expect(texto).not.toMatch(/bolivianos/);
    expect(texto).toMatch(/le enviará los datos de pago/);
  });
});
