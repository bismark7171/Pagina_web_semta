import { describe, expect, it } from "vitest";
import { combinarEspacios } from "@/lib/tarifas";
import { espaciosReserva } from "@/data/espaciosReserva";

describe("tarifas configuradas en SEMTA", () => {
  it("sin datos muestra los espacios base sin precio", () => {
    const espacios = combinarEspacios({ updatedAt: { seconds: 1 } });
    expect(espacios.map((e) => e.clave)).toEqual(espaciosReserva.map((e) => e.clave));
    expect(espacios.every((e) => e.precios.length === 0)).toBe(true);
  });

  it("aplica precios, oculta lo desactivado y agrega espacios nuevos", () => {
    const espacios = combinarEspacios({
      auditorio: { precio_dia: 500, precio_mes: 0, activo: true },
      sala: { precio_dia: 300, activo: false },
      "patio ecológico": { precio_dia: 100, activo: true },
    });
    expect(espacios.map((e) => e.clave)).toEqual([
      "salon_principal",
      "hospedaje",
      "auditorio",
      "patio ecológico",
    ]);
    expect(espacios.find((e) => e.clave === "auditorio")?.precios).toEqual(["Bs 500 por día"]);
  });
});
