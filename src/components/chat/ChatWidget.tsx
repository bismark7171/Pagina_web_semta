"use client";

import React, { useState, useEffect, useRef } from "react";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

import { getActiveBackend, getWebSocketUrl, forceRecheckBackends } from "@/lib/services/backendService";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  imageUrl?: string;
}

export default function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isWakingUp, setIsWakingUp] = useState(false);
  const [backendName, setBackendName] = useState<string>("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Wake up backend cuando se abre el chat
  useEffect(() => {
    if (isOpen && !wsRef.current) {
      wakeUpBackendAndConnect();
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Función para despertar el backend de Render (cold start)
  const wakeUpBackend = async (): Promise<boolean> => {
    try {
      setIsWakingUp(true);
      console.log("🚀 Despertando backend de Render...");

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 90000); // 90 segundos

      const response = await fetch(`${BACKEND_URL}/health`, {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Backend despierto:", data);
        return true;
      } else {
        console.warn("⚠️ Backend respondió con código:", response.status);
        return false;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        console.error("⏱️ Timeout despertando backend (90s)");
      } else {
        console.error("❌ Error despertando backend:", error);
      }
      return false;
    } finally {
      setIsWakingUp(false);
    }
  };

  // Despertar backend y luego conectar WebSocket
  const wakeUpBackendAndConnect = async () => {
    await wakeUpBackend();
    
    // Esperar 2 segundos adicionales para asegurar que el backend esté completamente listo
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    // Conectar WebSocket
    connectWebSocket();
  };

  const connectWebSocket = () => {
    try {
      const ws = new WebSocket(WEBSOCKET_URL);

      ws.onopen = () => {
        console.log(`✅ Conectado al agente SEMTA (${backendName})`);
        setIsConnected(true);
        // Mensaje de bienvenida
        setMessages([
          {
            role: "assistant",
            content:
              "👋 ¡Hola! Soy el asistente de SEMTA.\n\nPuedo ayudarte a reservar espacios en Casa SEMTA. Solo necesito:\n\n• Tu nombre completo\n• Qué espacio necesitas (sala, auditorio, hospedaje)\n• Tipo de alquiler (por día o por mes)\n• Fecha de inicio\n• Fecha de fin\n• Número de personas\n\n¿En qué puedo ayudarte?",
            timestamp: new Date(),
          },
        ]);
      };

      ws.onmessage = (event) => {
        const assistantMessage: Message = {
          role: "assistant",
          content: event.data,
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setIsTyping(false);
      };

      ws.onerror = (error) => {
        console.error("❌ Error WebSocket:", error);
        setIsConnected(false);

        // Forzar re-check de backends en siguiente intento
        forceRecheckBackends();
      };

      ws.onclose = () => {
        console.log("🔌 WebSocket desconectado");
        setIsConnected(false);
        wsRef.current = null;
      };

      wsRef.current = ws;
    } catch (error) {
      console.error("Error al conectar WebSocket:", error);
      setIsConnected(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Solo se permiten imágenes");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert("La imagen no debe superar 10 MB");
      return;
    }

    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const uploadImageToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "semta_upload");
    formData.append("folder", "semta/reservas/comprobantes");

    const response = await fetch(
      "https://api.cloudinary.com/v1_1/qtgzf0y4/image/upload",
      {
        method: "POST",
        body: formData,
      }
    );

    if (!response.ok) {
      throw new Error("Error al subir imagen");
    }

    const data = await response.json();
    return data.secure_url;
  };

  const sendMessage = async () => {
    if ((!inputText.trim() && !selectedImage) || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      return;
    }

    try {
      if (selectedImage) {
        setIsUploading(true);

        const imageUrl = await uploadImageToCloudinary(selectedImage);

        const userMessage: Message = {
          role: "user",
          content: inputText.trim() || "📸 Comprobante de pago",
          imageUrl: imageUrl,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setIsTyping(true);

        wsRef.current.send(
          JSON.stringify({
            type: "image",
            url: imageUrl,
            caption: inputText.trim(),
          })
        );

        setSelectedImage(null);
        setPreviewUrl(null);
        setIsUploading(false);
      } else {
        const userMessage: Message = {
          role: "user",
          content: inputText,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setIsTyping(true);

        wsRef.current.send(inputText);
      }

      setInputText("");
    } catch (error) {
      console.error("Error al enviar mensaje:", error);
      alert("Error al subir el comprobante. Intenta nuevamente.");
      setIsUploading(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Botón flotante */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex size-16 items-center justify-center rounded-full bg-primary shadow-lg transition-transform hover:scale-110 hover:shadow-xl"
          aria-label="Abrir chat"
        >
          <MaterialIcon name="chat" className="text-2xl text-white" />
        </button>
      )}

      {/* Ventana de chat */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[600px] w-[400px] flex-col rounded-2xl bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between rounded-t-2xl bg-primary p-4 text-white">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="grid size-10 place-items-center rounded-full bg-white/20">
                  <MaterialIcon name="support_agent" className="text-xl" />
                </div>
                {isConnected && (
                  <div className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-primary bg-green-400" />
                )}
              </div>
              <div>
                <h3 className="font-bold">Asistente SEMTA</h3>
                <p className="text-xs opacity-90">
                  {isWakingUp
                    ? "Conectando..."
                    : isConnected
                      ? `En línea ${backendName ? `(${backendName})` : ""}`
                      : "Desconectado"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="grid size-8 place-items-center rounded-full hover:bg-white/20"
            >
              <MaterialIcon name="close" className="text-xl" />
            </button>
          </div>

          {/* Loading Wake-Up */}
          {isWakingUp && (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
              <div className="size-16 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <div>
                <p className="font-semibold text-gray-900">Conectando con el servidor...</p>
                <p className="mt-1 text-sm text-gray-500">
                  Esto puede tardar hasta 1 minuto
                </p>
              </div>
            </div>
          )}

          {/* Mensajes */}
          {!isWakingUp && (
            <>
              <div className="flex-1 space-y-4 overflow-y-auto p-4">
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.role === "user"
                          ? "bg-primary text-white"
                          : "bg-gray-100 text-gray-900"
                      }`}
                    >
                      {msg.imageUrl && (
                        <img
                          src={msg.imageUrl}
                          alt="Comprobante"
                          className="mb-2 max-h-[200px] w-full rounded-lg object-cover"
                        />
                      )}
                      <p className="whitespace-pre-line text-sm">{msg.content}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          msg.role === "user" ? "text-white/70" : "text-gray-500"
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
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl bg-gray-100 px-4 py-3">
                      <div className="flex gap-1">
                        <div className="size-2 animate-bounce rounded-full bg-gray-400" />
                        <div className="size-2 animate-bounce rounded-full bg-gray-400 [animation-delay:0.2s]" />
                        <div className="size-2 animate-bounce rounded-full bg-gray-400 [animation-delay:0.4s]" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="border-t border-gray-200 p-4">
                {!isConnected ? (
                  <div className="text-center">
                    <p className="mb-2 text-sm text-gray-500">Reconectando...</p>
                    <button
                      onClick={() => wakeUpBackendAndConnect()}
                      className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary/90"
                    >
                      Reintentar conexión
                    </button>
                  </div>
                ) : (
                  <>
                    {previewUrl && (
                      <div className="mb-3 flex items-center gap-2 rounded-lg border border-gray-300 p-2">
                        <img
                          src={previewUrl}
                          alt="Preview"
                          className="size-16 rounded object-cover"
                        />
                        <span className="flex-1 text-xs text-gray-600">
                          {selectedImage?.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedImage(null);
                            setPreviewUrl(null);
                          }}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <MaterialIcon name="close" className="text-lg" />
                        </button>
                      </div>
                    )}

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        sendMessage();
                      }}
                      className="flex gap-2"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="grid size-10 place-items-center rounded-xl border border-gray-300 text-gray-600 transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                        title="Adjuntar comprobante"
                      >
                        <MaterialIcon name="attach_file" className="text-lg" />
                      </button>

                      <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder={
                          selectedImage
                            ? "Mensaje opcional..."
                            : "Escribe tu mensaje..."
                        }
                        disabled={isUploading}
                        className="flex-1 rounded-xl border border-gray-300 px-4 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
                      />
                      <button
                        type="submit"
                        disabled={(!inputText.trim() && !selectedImage) || isUploading}
                        className="grid size-10 place-items-center rounded-xl bg-primary text-white transition-colors hover:bg-primary/90 disabled:opacity-50"
                      >
                        {isUploading ? (
                          <div className="size-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        ) : (
                          <MaterialIcon name="send" className="text-lg" />
                        )}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
