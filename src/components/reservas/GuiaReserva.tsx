"use client";
import React, { useEffect, useState } from "react";
import { ControlButton } from "@/components/ui/ControlButton";
import { TextInput } from "@/components/ui/FormFields";

/** Datos que el agente acepta en `datos_previos`. */
export interface DatosReserva {
  nombre: string;
  espacio: string;
  tipo_alquiler: "dia" | "mes";
  fecha_inicio: string;
  fecha_fin: string;
  personas: number;
}

const PERSONAS = [1, 5, 10, 20];
const OPCION =
  "min-h-11 rounded-full border border-primary px-4 py-2 text-body-sm font-semibold text-primary hover:bg-primary-container/20";
const PRINCIPAL =
  "min-h-11 rounded-full bg-primary px-5 py-2 text-body-sm font-semibold text-on-primary hover:bg-primary/90";

/** Fecha de hoy en Bolivia (UTC-4), igual que la valida el agente. */
const hoyBolivia = () => new Date(Date.now() - 4 * 3600000).toISOString().slice(0, 10);
const fechaCorta = (iso: string) => iso.split("-").reverse().join("/");

export function resumenReserva(d: DatosReserva) {
  return [
    `Espacio: ${d.espacio}`,
    `Alquiler: ${d.tipo_alquiler === "mes" ? "por mes" : "por día"}`,
    `Fechas: ${fechaCorta(d.fecha_inicio)} al ${fechaCorta(d.fecha_fin)}`,
    `Personas: ${d.personas}`,
    `Nombre: ${d.nombre}`,
  ].join("\n");
}

/** Reserva por opciones: el cliente solo escribe su nombre (y las fechas en el calendario). */
export function GuiaReserva({
  espacios,
  ocupado,
  onConfirmar,
  onAvance,
  onCambio,
}: {
  espacios: ReadonlyArray<{ nombre: string }>;
  ocupado: boolean;
  onConfirmar: (datos: DatosReserva) => void;
  /** Se llama al cambiar de paso para mantener la pregunta a la vista. */
  onAvance: () => void;
  /** Lo elegido hasta ahora: vale aunque después la persona escriba o hable. */
  onCambio?: (parcial: Partial<DatosReserva>) => void;
}) {
  const [datos, setDatos] = useState<Partial<DatosReserva>>({});
  const [inicio, setInicio] = useState("");
  const [fin, setFin] = useState("");
  const [otraCantidad, setOtraCantidad] = useState<string | null>(null);
  const [nombre, setNombre] = useState("");
  const paso = !datos.espacio
    ? 0
    : !datos.tipo_alquiler
      ? 1
      : !datos.fecha_fin
        ? 2
        : !datos.personas
          ? 3
          : !datos.nombre
            ? 4
            : 5;

  useEffect(() => {
    if (paso > 0) onAvance();
  }, [paso, otraCantidad, onAvance]);

  useEffect(() => {
    onCambio?.(datos);
  }, [datos, onCambio]);

  const elegir = (parte: Partial<DatosReserva>) => setDatos((prev) => ({ ...prev, ...parte }));

  const atras = () => {
    const campos = [["espacio"], ["tipo_alquiler"], ["fecha_inicio", "fecha_fin"], ["personas"]];
    campos.push(["nombre"]);
    setDatos((prev) => {
      const copia: Record<string, unknown> = { ...prev };
      campos[paso - 1].forEach((campo) => delete copia[campo]);
      return copia as Partial<DatosReserva>;
    });
    setOtraCantidad(null);
  };

  const hoy = hoyBolivia();
  const fechasValidas = inicio >= hoy && fin >= inicio;
  const cantidad = Number(otraCantidad);
  const preguntas = [
    "¿Qué espacio necesita?",
    "¿Cómo desea alquilarlo?",
    "Elija las fechas",
    "¿Cuántas personas serán?",
    "Escriba su nombre completo",
    "Revise su solicitud",
  ];

  return (
    <div
      role="group"
      aria-label="Reserva guiada"
      className="space-y-3 rounded-2xl border border-outline-variant bg-surface-container px-4 py-4 text-on-surface"
    >
      <p className="text-body-md font-semibold">{preguntas[paso]}</p>

      {paso === 0 && (
        <div className="flex flex-wrap gap-2">
          {espacios.map(({ nombre: espacio }) => (
            <ControlButton
              key={espacio}
              type="button"
              className={OPCION}
              onClick={() => elegir({ espacio })}
            >
              {espacio}
            </ControlButton>
          ))}
        </div>
      )}

      {paso === 1 && (
        <div className="flex flex-wrap gap-2">
          <ControlButton
            type="button"
            className={OPCION}
            onClick={() => elegir({ tipo_alquiler: "dia" })}
          >
            Por día
          </ControlButton>
          <ControlButton
            type="button"
            className={OPCION}
            onClick={() => elegir({ tipo_alquiler: "mes" })}
          >
            Por mes
          </ControlButton>
        </div>
      )}

      {paso === 2 && (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-label-sm">
              Desde
              <TextInput
                type="date"
                min={hoy}
                value={inicio}
                onChange={(e) => setInicio(e.target.value)}
              />
            </label>
            <label className="text-label-sm">
              Hasta
              <TextInput
                type="date"
                min={inicio || hoy}
                value={fin}
                onChange={(e) => setFin(e.target.value)}
              />
            </label>
          </div>
          <ControlButton
            type="button"
            className={PRINCIPAL}
            disabled={!fechasValidas}
            onClick={() => elegir({ fecha_inicio: inicio, fecha_fin: fin })}
          >
            Continuar
          </ControlButton>
        </div>
      )}

      {paso === 3 && (
        <div className="flex flex-wrap items-center gap-2">
          {PERSONAS.map((personas) => (
            <ControlButton
              key={personas}
              type="button"
              className={OPCION}
              onClick={() => elegir({ personas })}
            >
              {personas}
            </ControlButton>
          ))}
          {otraCantidad === null ? (
            <ControlButton type="button" className={OPCION} onClick={() => setOtraCantidad("")}>
              Otra cantidad
            </ControlButton>
          ) : (
            <form
              className="flex w-full gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                elegir({ personas: cantidad });
              }}
            >
              <TextInput
                type="number"
                inputMode="numeric"
                min={1}
                max={10000}
                aria-label="Cantidad de personas"
                value={otraCantidad}
                onChange={(e) => setOtraCantidad(e.target.value)}
                className="min-w-0 flex-1"
              />
              <ControlButton
                type="submit"
                className={PRINCIPAL}
                disabled={!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 10000}
              >
                Continuar
              </ControlButton>
            </form>
          )}
        </div>
      )}

      {paso === 4 && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (nombre.trim()) elegir({ nombre: nombre.trim() });
          }}
        >
          <TextInput
            type="text"
            autoComplete="name"
            maxLength={120}
            aria-label="Nombre completo"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="min-w-0 flex-1"
          />
          <ControlButton type="submit" className={PRINCIPAL} disabled={!nombre.trim()}>
            Continuar
          </ControlButton>
        </form>
      )}

      {paso === 5 && (
        <div className="space-y-3">
          <p className="whitespace-pre-line text-body-sm">
            {resumenReserva(datos as DatosReserva)}
          </p>
          <ControlButton
            type="button"
            className={PRINCIPAL}
            disabled={ocupado}
            onClick={() => onConfirmar(datos as DatosReserva)}
          >
            Confirmar reserva
          </ControlButton>
        </div>
      )}

      {paso > 0 && (
        <ControlButton
          type="button"
          className="block text-body-sm text-on-surface-variant underline"
          disabled={ocupado}
          onClick={atras}
        >
          {paso === 5 ? "Cambiar" : "Atrás"}
        </ControlButton>
      )}
    </div>
  );
}
