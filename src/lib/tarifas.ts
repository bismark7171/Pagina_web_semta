/**
 * Precios de Casa SEMTA: se administran en SEMTA (Tarifas) y se guardan en
 * Firestore `config/tarifas` (lectura pública). La web no inventa precios:
 * sin dato guardado, el espacio se muestra sin precio.
 */
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { espaciosReserva } from "@/data/espaciosReserva";

export interface Espacio {
  clave: string;
  icono: string;
  nombre: string;
  capacidad: string;
  detalle: string;
  precios: string[];
}

interface Tarifa {
  precio_dia?: unknown;
  precio_mes?: unknown;
  activo?: unknown;
}

const precio = (valor: unknown, unidad: string) =>
  typeof valor === "number" && valor > 0
    ? [`Bs ${valor.toLocaleString("es-BO")} por ${unidad}`]
    : [];

const precios = (t?: Tarifa) => [...precio(t?.precio_dia, "día"), ...precio(t?.precio_mes, "mes")];

/** Combina los espacios descritos en la web con lo configurado en SEMTA. */
export function combinarEspacios(datos: Record<string, unknown>): Espacio[] {
  const tarifas = Object.fromEntries(
    Object.entries(datos).filter(
      ([, v]) => typeof v === "object" && v !== null && !("seconds" in v),
    ),
  ) as Record<string, Tarifa>;

  const base = espaciosReserva.map((e) => ({ ...e, precios: precios(tarifas[e.clave]) }));
  const extras = Object.keys(tarifas)
    .filter((clave) => !espaciosReserva.some((e) => e.clave === clave))
    .map((clave) => ({
      clave,
      icono: "meeting_room",
      nombre: clave.charAt(0).toUpperCase() + clave.slice(1),
      capacidad: "A consultar",
      detalle: "Consulta disponibilidad con el equipo.",
      precios: precios(tarifas[clave]),
    }));

  // Lo desactivado en SEMTA no se ofrece.
  return [...base, ...extras].filter((e) => tarifas[e.clave]?.activo !== false);
}

export async function getEspacios(): Promise<Espacio[]> {
  try {
    const snap = await getDoc(doc(db, "config", "tarifas"));
    return combinarEspacios(snap.data() ?? {});
  } catch {
    return combinarEspacios({});
  }
}
