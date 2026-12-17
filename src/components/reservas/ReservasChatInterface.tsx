"use client";
/* eslint-disable @next/next/no-img-element -- comprobantes, QR y previews dinámicos (data/blob), no optimizables por next/image */
import { TextInput } from "@/components/ui/FormFields";
import { ControlButton } from "@/components/ui/ControlButton";

import { espaciosReserva } from "@/data/espaciosReserva";
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  getReservationStatus,
  sendReservationMessage,
} from "@/lib/services/reservationChatService";
import { uploadReceiptImage } from "@/lib/services/imageUploadService";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { useHumanActivity } from "@/hooks/useHumanActivity";
import { GuiaReserva, resumenReserva, type DatosReserva } from "./GuiaReserva";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  imageUrl?: string;
  qrUrl?: string; // QR de pago que envía el agente automáticamente
}

// Configuración de Supabase desde variables de entorno
const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://fnhccximdgnovpijgdtz.supabase.co";
const FUNCTION_URL = `${SUPABASE_URL}/functions/v1/chat-web`;
const STATUS_URL = `${SUPABASE_URL}/functions/v1/estado-reserva`;
// Reserva cuya decisión (aprobada/rechazada) ya se mostró en este navegador.
const DECISION_SHOWN_KEY = "semta.web.reservation.decision";
// Reservas de esta pestaña que todavía esperan la decisión.
const PENDING_KEY = "semta.web.reservation.pending";
// Cada cuánto se consulta si el administrador ya decidió.
const STATUS_POLL_MS = 20_000;

type Credencial = { reserva_id: string; receipt_token: string };

const esCredencial = (v: unknown): v is Credencial =>
  typeof (v as Credencial)?.reserva_id === "string" &&
  typeof (v as Credencial)?.receipt_token === "string";

function guardarPendientes(lista: Credencial[]) {
  try {
    sessionStorage.setItem(PENDING_KEY, JSON.stringify(lista));
  } catch {
    /* Se conserva en memoria durante esta sesión. */
  }
}

export default function ReservasChatInterface({
  espacios = espaciosReserva,
}: {
  /** Espacios vigentes según SEMTA. */
  espacios?: ReadonlyArray<{ nombre: string }>;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [sessionId] = useState(
    () => `session_${Date.now()}_${Math.random().toString(36).slice(2)}`,
  );
  // Datos ya dichos por el cliente: el servidor no guarda la conversación.
  const datosRef = useRef<unknown>(undefined);
  const reservationRef = useRef<{ reserva_id: string; receipt_token: string } | null>(null);
  const sendingRef = useRef(false);
  const pendientesRef = useRef<Credencial[]>([]);
  const [error, setError] = useState<string | null>(null);

  const messagesViewportRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  // Botones de reserva: se ocultan si el cliente prefiere escribir o ya reservó.
  const [guiaVisible, setGuiaVisible] = useState(true);
  const mostrarFinal = useCallback(() => {
    const viewport = messagesViewportRef.current;
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }, []);

  // Hook de detección de actividad humana (para la protección heurística)
  const humanActivity = useHumanActivity();

  useEffect(() => {
    // Recuperar la credencial solo en este navegador/pestaña, nunca en la URL.
    try {
      const stored = sessionStorage.getItem("semta.web.reservation");
      if (stored) {
        const value = JSON.parse(stored);
        if (typeof value.reserva_id === "string" && typeof value.receipt_token === "string") {
          reservationRef.current = value;
          setGuiaVisible(false);
        }
      }
      const lista = sessionStorage.getItem(PENDING_KEY);
      if (lista) {
        pendientesRef.current = (JSON.parse(lista) as unknown[]).filter(esCredencial);
      } else {
        const actual = reservationRef.current;
        if (actual && sessionStorage.getItem(DECISION_SHOWN_KEY) !== actual.reserva_id) {
          pendientesRef.current = [actual];
        }
      }
    } catch {
      /* El chat sigue funcionando si el almacenamiento está bloqueado. */
    }
    // Mensaje de bienvenida
    setMessages([
      {
        role: "assistant",
        content: "¡Hola! Elija una opción para reservar. Si prefiere, también puede escribir.",
        timestamp: new Date(),
      },
    ]);
  }, []);

  // Las reservas del chat web no tienen WhatsApp: cuando el administrador
  // aprueba o rechaza, el chat lo avisa aquí. Se consulta cada 20 s solo con la
  // pestaña visible, por cada reserva que aún no tiene decisión.
  useEffect(() => {
    let active = true;
    let consultando = false;
    const check = async () => {
      if (consultando || document.visibilityState === "hidden") return;
      consultando = true;
      for (const reservation of [...pendientesRef.current]) {
        try {
          const status = await getReservationStatus(STATUS_URL, reservation);
          if (!active) break;
          if (!status.final || !status.mensaje) continue;
          pendientesRef.current = pendientesRef.current.filter(
            (p) => p.reserva_id !== reservation.reserva_id,
          );
          guardarPendientes(pendientesRef.current);
          try {
            sessionStorage.setItem(DECISION_SHOWN_KEY, reservation.reserva_id);
          } catch {
            /* ignorado */
          }
          setMessages((prev) => [
            ...prev,
            { role: "assistant", content: status.mensaje as string, timestamp: new Date() },
          ]);
        } catch {
          /* Sin red o error temporal: se reintenta en el siguiente ciclo. */
        }
      }
      consultando = false;
    };
    const timer = window.setInterval(check, STATUS_POLL_MS);
    void check();
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const viewport = messagesViewportRef.current;
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }, [messages, isTyping]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Solo se permiten imágenes");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("La imagen no debe superar 10 MB");
      return;
    }

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setError(null);
  };

  const sendMessage = async (guiado?: DatosReserva) => {
    if ((!guiado && !inputText.trim() && !selectedImage) || sendingRef.current) {
      return;
    }
    const imagen = guiado ? null : selectedImage;

    if (imagen && !reservationRef.current) {
      setError("Primero solicita una reserva en este chat antes de adjuntar el comprobante.");
      return;
    }
    sendingRef.current = true;
    setError(null);

    try {
      let imageUrl: string | undefined;

      // Si hay imagen, subirla primero a Cloudinary
      if (imagen) {
        setIsUploading(true);
        imageUrl = await uploadReceiptImage(imagen);
        setIsUploading(false);
      }

      // Mensaje del usuario
      const userMessage: Message = {
        role: "user",
        content: guiado
          ? `Confirmar reserva\n${resumenReserva(guiado)}`
          : inputText.trim() || (imageUrl ? "Comprobante de pago" : ""),
        imageUrl,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setIsTyping(true);
      if (!guiado) {
        setInputText("");
        setSelectedImage(null);
        setPreviewUrl(null);
        if (!imageUrl) setGuiaVisible(false);
      }

      // Construir payload con actividad humana (para capa heurística)
      const payload: Record<string, unknown> = {
        sessionId,
        // Con botones los datos van completos en `datos_previos`; el texto es neutro
        // para que la IA no los reinterprete.
        message: guiado ? "Confirmar reserva" : userMessage.content,
        type: imageUrl ? "image" : "text",
        human_fingerprint: {
          mouseMovements: humanActivity.mouseMovements,
          keystrokes: humanActivity.keystrokes,
          scrolls: 0,
          clicks: 1,
          interactionTime: humanActivity.timeOnPage,
          humanScore: Math.min(
            100,
            Math.floor(
              humanActivity.mouseMovements * 0.3 +
                humanActivity.keystrokes * 0.5 +
                humanActivity.timeOnPage / 100,
            ),
          ),
          userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
          language: typeof navigator !== "undefined" ? navigator.language : "es-ES",
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          screenResolution:
            typeof window !== "undefined"
              ? `${window.screen.width}x${window.screen.height}`
              : "1920x1080",
        },
      };

      if (guiado) payload.datos_previos = guiado;
      else if (!imageUrl && datosRef.current) payload.datos_previos = datosRef.current;

      if (imageUrl) {
        payload.imageUrl = imageUrl;
        Object.assign(payload, reservationRef.current);
      }

      // Enviar al backend de Supabase (con protección de 3 capas)
      const data = await sendReservationMessage(FUNCTION_URL, payload);

      if (typeof data.reserva_id === "string" && typeof data.receipt_token === "string") {
        reservationRef.current = { reserva_id: data.reserva_id, receipt_token: data.receipt_token };
        pendientesRef.current = [
          ...pendientesRef.current.filter((p) => p.reserva_id !== data.reserva_id),
          reservationRef.current,
        ];
        guardarPendientes(pendientesRef.current);
        try {
          sessionStorage.setItem("semta.web.reservation", JSON.stringify(reservationRef.current));
        } catch {
          /* Se conserva en memoria durante esta sesión. */
        }
      }

      if (typeof data.reserva_id === "string") {
        datosRef.current = undefined;
        setGuiaVisible(false);
      } else if (data.datos) datosRef.current = data.datos;

      // Mensaje del asistente — incluye el QR si el agente lo devuelve
      const assistantMessage: Message = {
        role: "assistant",
        content: data.reply || data.message || "Respuesta recibida",
        qrUrl: typeof data.qr_url === "string" ? data.qr_url : undefined,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("Error al enviar mensaje:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Error al comunicarse con el servidor. Intenta nuevamente.",
      );
    } finally {
      sendingRef.current = false;
      setIsTyping(false);
      setIsUploading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-[520px] sm:h-[640px] w-full min-w-0 flex-col rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-lg">
      {/* Header */}
      <div className="flex items-center gap-3 rounded-t-3xl border-b border-outline-variant bg-primary-container/10 p-5">
        <div className="grid size-12 place-items-center rounded-2xl bg-primary text-on-primary">
          <MaterialIcon name="support_agent" className="text-[26px]" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="font-headline-sm text-on-surface">Asistente de Reservas</h2>
          <p className="flex items-center gap-1.5 text-body-sm text-on-surface-variant">
            Consulta y solicita un espacio
          </p>
        </div>
      </div>

      {/* Mensajes */}
      <div
        ref={messagesViewportRef}
        className="min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto break-words p-5"
      >
        {messages.length === 0 && (
          <p role="status" className="text-body-sm text-on-surface-variant">
            Preparando el asistente…
          </p>
        )}
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-5 py-3 ${
                msg.role === "user"
                  ? "bg-primary text-on-primary shadow-md"
                  : "border border-outline-variant bg-surface-container text-on-surface"
              }`}
            >
              {msg.imageUrl && (
                <img
                  src={msg.imageUrl}
                  alt="Comprobante"
                  className="mb-3 max-h-[200px] w-full rounded-xl object-cover"
                />
              )}
              <p className="whitespace-pre-line text-body-md leading-relaxed">{msg.content}</p>
              {/* QR de pago — aparece automáticamente cuando el agente crea la reserva */}
              {msg.qrUrl && (
                <div className="mt-4 rounded-2xl border border-primary/30 bg-surface-container-lowest p-4 text-center">
                  <p className="mb-3 text-label-sm font-semibold text-on-surface">
                    📲 QR de pago — escanea con tu app bancaria
                  </p>
                  <img
                    src={msg.qrUrl}
                    alt="QR de pago SEMTA"
                    className="mx-auto max-w-[200px] rounded-xl border border-outline-variant shadow"
                  />
                  <p className="mt-3 text-label-sm text-on-surface-variant">
                    Después de pagar, envía la foto del comprobante aquí 👇
                  </p>
                </div>
              )}
              <p
                className={`mt-2 text-label-sm ${
                  msg.role === "user" ? "text-on-primary/70" : "text-on-surface-variant"
                }`}
              >
                {msg.timestamp.toLocaleTimeString("es-BO", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
        ))}

        {messages.length > 0 &&
          (guiaVisible ? (
            <GuiaReserva
              espacios={espacios}
              ocupado={isTyping || isUploading}
              onConfirmar={sendMessage}
              onAvance={mostrarFinal}
            />
          ) : (
            <div className="flex justify-center">
              <ControlButton
                type="button"
                disabled={isTyping || isUploading}
                onClick={() => {
                  datosRef.current = undefined;
                  setGuiaVisible(true);
                }}
                className="min-h-11 rounded-full border border-primary px-4 py-2 text-body-sm font-semibold text-primary hover:bg-primary-container/20"
              >
                Reservar con opciones
              </ControlButton>
            </div>
          ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-outline-variant bg-surface-container px-5 py-3">
              <div className="flex gap-1.5">
                <div className="size-2.5 animate-bounce rounded-full bg-primary/60" />
                <div className="size-2.5 animate-bounce rounded-full bg-primary/60 [animation-delay:0.2s]" />
                <div className="size-2.5 animate-bounce rounded-full bg-primary/60 [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-center">
            <div className="flex items-start gap-3 rounded-2xl border border-error bg-error-container/10 px-5 py-3 text-body-sm text-error">
              <MaterialIcon name="error" className="mt-0.5 text-[20px]" />
              <div>
                <p className="font-semibold">Error</p>
                <p className="mt-1 text-on-error-container">{error}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-outline-variant p-3 sm:p-5">
        {previewUrl && (
          <div className="mb-4 flex items-center gap-3 rounded-2xl border border-outline-variant bg-surface-container p-3">
            <img src={previewUrl} alt="Preview" className="size-16 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-body-sm font-medium text-on-surface">{selectedImage?.name}</p>
              <p className="text-label-sm text-on-surface-variant">
                {selectedImage && (selectedImage.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <ControlButton
              type="button"
              onClick={() => {
                setSelectedImage(null);
                setPreviewUrl(null);
              }}
              className="grid size-10 place-items-center rounded-full text-on-surface-variant transition-colors hover:bg-error-container hover:text-error"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </ControlButton>
          </div>
        )}

        <div className="flex min-w-0 gap-2 sm:gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />

          <ControlButton
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || isTyping}
            className="grid size-12 shrink-0 place-items-center rounded-2xl border border-outline-variant text-on-surface-variant transition-colors hover:border-primary hover:bg-primary-container/10 hover:text-primary disabled:opacity-50"
            title="Adjuntar comprobante"
            aria-label="Adjuntar comprobante"
          >
            <MaterialIcon name="attach_file" className="text-[22px]" />
          </ControlButton>

          <TextInput
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={
              selectedImage
                ? "Mensaje opcional..."
                : reservationRef.current
                  ? "Paga el QR y adjunta tu comprobante con 📎..."
                  : "Escribe tu mensaje..."
            }
            disabled={isUploading || isTyping}
            aria-label="Mensaje para el asistente"
            className="min-w-0 flex-1"
          />

          <ControlButton
            type="button"
            aria-label="Enviar mensaje"
            onClick={() => sendMessage()}
            disabled={(!inputText.trim() && !selectedImage) || isUploading || isTyping}
            className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-on-primary shadow-md transition-all hover:bg-primary/90 hover:shadow-lg disabled:opacity-50"
          >
            {isUploading ? (
              <div className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <MaterialIcon name="send" className="text-[22px]" />
            )}
          </ControlButton>
        </div>

        <p className="mt-3 text-center text-label-sm text-on-surface-variant">
          La solicitud queda pendiente de revisión.
        </p>
      </div>
    </div>
  );
}
