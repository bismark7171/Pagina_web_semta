"use client";

import React, { useState, useEffect, useRef } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fnhccximdgnovpijgdtz.supabase.co";
// Mismo cloud name y preset que usa imageUploadService.ts
const CLOUDINARY_UPLOAD_URL = "https://api.cloudinary.com/v1_1/qtgzf0y4/image/upload";
const CLOUDINARY_PRESET = "semta_upload";

interface ReservaInfo {
  nombre: string;
  espacio: string;
  fechaInicio: string;
  fechaFin: string;
  personas: number;
  total: number;
  estado: string;
}

interface Props {
  reservaId: string;
}

export default function SubirComprobanteForm({ reservaId }: Props) {
  const [reserva, setReserva] = useState<ReservaInfo | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [archivo, setArchivo] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [exito, setExito] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // ── Cargar datos de la reserva y el QR ───────────────────────
  useEffect(() => {
    async function cargar() {
      try {
        setCargando(true);
        setError(null);

        // 1. Leer reserva desde Supabase/Firestore via Edge Function
        const resReserva = await fetch(`${SUPABASE_URL}/functions/v1/obtener-reserva`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: reservaId }),
        });

        if (resReserva.ok) {
          const data = await resReserva.json();
          if (data.reserva) {
            const estadosPermitidos = ["esperando_qr", "esperando_comprobante"];
            if (!estadosPermitidos.includes(data.reserva.estado)) {
              setError(
                data.reserva.estado === "aprobada"
                  ? "Tu reserva ya fue aprobada. No necesitas subir nada más."
                  : data.reserva.estado === "rechazada"
                    ? "Esta reserva fue rechazada. Contáctanos para más información."
                    : "Esta reserva ya fue procesada y no acepta comprobantes.",
              );
            } else {
              setReserva({
                nombre: data.reserva.nombre,
                espacio: data.reserva.espacio,
                fechaInicio: data.reserva.fecha_inicio,
                fechaFin: data.reserva.fecha_fin,
                personas: data.reserva.personas,
                total: data.reserva.total_referencial ?? 0,
                estado: data.reserva.estado,
              });
            }
          }
        }

        // 2. Cargar QR de pago desde config
        const resQr = await fetch(`${SUPABASE_URL}/functions/v1/obtener-qr-pago`, {
          method: "GET",
        });
        if (resQr.ok) {
          const dataQr = await resQr.json();
          setQrUrl(dataQr.url ?? null);
        }
      } catch {
        setError("No se pudo cargar la información de la reserva.");
      } finally {
        setCargando(false);
      }
    }

    cargar();
  }, [reservaId]);

  // ── Seleccionar imagen ────────────────────────────────────────
  function onSeleccionarArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Solo se aceptan imágenes (JPG, PNG, etc.).");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("La imagen no debe superar 10 MB.");
      return;
    }
    setArchivo(file);
    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
  }

  // ── Subir comprobante ─────────────────────────────────────────
  async function onSubir() {
    if (!archivo) return;
    setSubiendo(true);
    setError(null);

    try {
      // 1. Subir imagen a Cloudinary
      const form = new FormData();
      form.append("file", archivo);
      form.append("upload_preset", CLOUDINARY_PRESET);
      form.append("folder", "semta/reservas/comprobantes");

      const resCloud = await fetch(CLOUDINARY_UPLOAD_URL, { method: "POST", body: form });
      if (!resCloud.ok)
        throw new Error("Error al subir la imagen. Intenta con una imagen más pequeña.");
      const cloudData = await resCloud.json();
      const comprobanteUrl: string = cloudData.secure_url;

      // 2. Registrar comprobante en Firestore vía Edge Function pública
      const resRegistrar = await fetch(`${SUPABASE_URL}/functions/v1/registrar-comprobante`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reservaId, comprobante_url: comprobanteUrl }),
      });

      if (!resRegistrar.ok) {
        const err = await resRegistrar.json().catch(() => ({}));
        // Imagen subida pero no registrada — dar mensaje específico
        throw new Error(
          err.error ?? "Tu imagen se subió, pero no se pudo registrar. Intenta de nuevo.",
        );
      }

      setExito(true);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Error inesperado.");
    } finally {
      setSubiendo(false);
    }
  }

  // ── Loading ───────────────────────────────────────────────────
  if (cargando) {
    return (
      <div className="flex min-h-64 items-center justify-center rounded-3xl border border-outline-variant bg-surface-container-lowest p-8">
        <div className="text-center">
          <div className="mx-auto mb-4 size-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-body-md text-on-surface-variant">
            Cargando información de la reserva…
          </p>
        </div>
      </div>
    );
  }

  // ── Éxito ─────────────────────────────────────────────────────
  if (exito) {
    return (
      <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-8 text-center">
        <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-primary/10">
          <MaterialIcon name="check_circle" className="text-5xl text-primary" />
        </div>
        <h2 className="mb-2 font-headline-sm text-on-surface">¡Comprobante enviado!</h2>
        <p className="mb-6 text-body-md text-on-surface-variant">
          El equipo de SEMTA revisará tu pago y confirmará la reserva a la brevedad. Recibirás una
          notificación cuando sea aprobada.
        </p>
        <div className="rounded-2xl border border-outline-variant bg-surface-container p-4 text-left">
          <p className="text-label-sm text-on-surface-variant">Código de reserva</p>
          <p className="font-mono text-body-md font-semibold text-on-surface">
            {reservaId.substring(0, 8).toUpperCase()}
          </p>
        </div>
      </div>
    );
  }

  // ── Error fatal de carga (sin reserva Y sin posibilidad de subir) ───
  if (!cargando && !reserva && error && !exito) {
    return (
      <div className="rounded-3xl border border-error bg-error-container/10 p-8 text-center">
        <MaterialIcon name="error" className="mx-auto mb-3 text-5xl text-error" />
        <p className="text-body-md text-on-error-container">{error}</p>
      </div>
    );
  }

  // ── Formulario principal ──────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Resumen de la reserva */}
      {reserva && (
        <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
              <MaterialIcon name="calendar_today" className="text-[20px] text-primary" />
            </div>
            <div>
              <p className="font-title-sm text-on-surface">Tu reserva</p>
              <p className="text-label-sm text-on-surface-variant">
                ID: {reservaId.substring(0, 8).toUpperCase()}
              </p>
            </div>
          </div>
          <div className="grid gap-3 text-body-sm sm:grid-cols-2">
            <div>
              <span className="text-on-surface-variant">Nombre: </span>
              <span className="font-medium text-on-surface">{reserva.nombre}</span>
            </div>
            <div>
              <span className="text-on-surface-variant">Espacio: </span>
              <span className="font-medium text-on-surface capitalize">{reserva.espacio}</span>
            </div>
            <div>
              <span className="text-on-surface-variant">Personas: </span>
              <span className="font-medium text-on-surface">{reserva.personas}</span>
            </div>
            <div>
              <span className="text-on-surface-variant">Fechas: </span>
              <span className="font-medium text-on-surface">
                {reserva.fechaInicio} — {reserva.fechaFin}
              </span>
            </div>
            {reserva.total > 0 && (
              <div className="sm:col-span-2">
                <span className="text-on-surface-variant">Total referencial: </span>
                <span className="font-semibold text-primary">Bs. {reserva.total.toFixed(2)}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Instrucciones paso a paso */}
      <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6">
        <p className="mb-4 font-title-sm text-on-surface">¿Cómo pagar?</p>
        <ol className="space-y-3 text-body-sm text-on-surface-variant">
          <li className="flex items-start gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-label-sm font-bold text-on-primary">
              1
            </span>
            <span>Escanea el QR con tu app bancaria.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-label-sm font-bold text-on-primary">
              2
            </span>
            <span>Realiza la transferencia por el monto indicado.</span>
          </li>
          <li className="flex items-start gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-label-sm font-bold text-on-primary">
              3
            </span>
            <span>Toma foto o captura del comprobante y súbelo aquí abajo.</span>
          </li>
        </ol>
      </div>

      {/* QR de pago */}
      <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
            <MaterialIcon name="qr_code" className="text-[20px] text-primary" />
          </div>
          <div>
            <p className="font-title-sm text-on-surface">QR de pago</p>
            <p className="text-label-sm text-on-surface-variant">
              Escanea y realiza la transferencia
            </p>
          </div>
        </div>
        {qrUrl ? (
          <div className="flex justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrUrl}
              alt="QR de pago SEMTA"
              className="max-w-xs rounded-2xl border border-outline-variant shadow-md"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-outline-variant bg-surface-container p-8 text-center">
            <MaterialIcon name="qr_code" className="text-5xl text-on-surface-variant" />
            <p className="text-body-sm text-on-surface-variant">
              El QR de pago está siendo generado. Si no aparece, contacta a SEMTA.
            </p>
          </div>
        )}
      </div>

      {/* Subir comprobante */}
      <div className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
            <MaterialIcon name="upload_file" className="text-[20px] text-primary" />
          </div>
          <div>
            <p className="font-title-sm text-on-surface">Sube tu comprobante</p>
            <p className="text-label-sm text-on-surface-variant">
              Foto o captura del comprobante de pago
            </p>
          </div>
        </div>

        {/* Área de selección */}
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={onSeleccionarArchivo}
        />

        {!preview ? (
          <button
            onClick={() => fileRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-outline-variant bg-surface-container p-10 text-center transition hover:border-primary hover:bg-primary/5"
          >
            <MaterialIcon name="add_photo_alternate" className="text-5xl text-on-surface-variant" />
            <p className="font-title-sm text-on-surface">Seleccionar imagen</p>
            <p className="text-body-sm text-on-surface-variant">
              JPG, PNG u otro formato de imagen
            </p>
          </button>
        ) : (
          <div className="space-y-4">
            {/* Preview */}
            <div className="relative overflow-hidden rounded-2xl border border-outline-variant">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={preview} alt="Vista previa" className="max-h-80 w-full object-contain" />
              <button
                onClick={() => {
                  setArchivo(null);
                  setPreview(null);
                }}
                className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-surface/90 shadow"
                aria-label="Eliminar imagen"
              >
                <MaterialIcon name="close" className="text-[18px] text-on-surface" />
              </button>
            </div>
            <button
              onClick={() => fileRef.current?.click()}
              className="text-body-sm text-primary underline"
            >
              Cambiar imagen
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-error bg-error-container/10 p-4">
            <MaterialIcon name="error" className="mt-0.5 text-[18px] text-error" />
            <p className="text-body-sm text-on-error-container">{error}</p>
          </div>
        )}

        {/* Botón subir */}
        <button
          onClick={onSubir}
          disabled={!archivo || subiendo}
          className="mt-6 w-full rounded-2xl bg-primary px-6 py-4 font-title-sm text-on-primary shadow-md transition enabled:hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {subiendo ? (
            <span className="flex items-center justify-center gap-2">
              <span className="size-5 animate-spin rounded-full border-2 border-on-primary border-t-transparent" />
              Enviando comprobante…
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <MaterialIcon name="send" className="text-[20px]" />
              Enviar comprobante
            </span>
          )}
        </button>
      </div>

      {/* Aviso */}
      <p className="text-center text-body-sm text-on-surface-variant">
        Una vez enviado, el equipo de SEMTA verificará el pago y recibirás confirmación. No
        abandones esta página mientras se sube el archivo.
      </p>
    </div>
  );
}
