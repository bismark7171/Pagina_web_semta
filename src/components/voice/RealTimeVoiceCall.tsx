"use client";
import { ControlButton } from "@/components/ui/ControlButton";
import { AppIcon } from "@/components/ui/AppIcon";

import { useState, useEffect, useRef } from "react";
import DailyIframe, {
  DailyCall,
  DailyParticipant,
  DailyEventObjectAppMessage,
} from "@daily-co/daily-js";

interface RealTimeVoiceCallProps {
  onClose?: () => void;
}

type CallState = "idle" | "connecting" | "connected" | "ended" | "error";
type ParticipantState = "listening" | "speaking" | "thinking";

interface TranscriptEntry {
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
}

export default function RealTimeVoiceCall({ onClose }: RealTimeVoiceCallProps) {
  const [callState, setCallState] = useState<CallState>("idle");
  const [participantState, setParticipantState] = useState<ParticipantState>("listening");
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [error, setError] = useState<string>("");

  const callObjectRef = useRef<DailyCall | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, []);

  const cleanup = () => {
    if (connectionTimerRef.current) clearTimeout(connectionTimerRef.current);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (callObjectRef.current) {
      callObjectRef.current.destroy();
      callObjectRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  };

  const connectionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startCall = async () => {
    try {
      setCallState("connecting");
      setError("");

      // 1. Crear sala en Daily.co
      const response = await fetch("/api/voice/create-room", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("No se pudo crear la sala de voz");
      }

      const { roomUrl: newRoomUrl, token } = await response.json();

      // 2. Crear instancia de Daily
      const callObject = DailyIframe.createCallObject({
        audioSource: true,
        videoSource: false,
      });
      callObjectRef.current = callObject;

      // 3. Configurar eventos
      callObject
        .on("joined-meeting", handleJoinedMeeting)
        .on("participant-joined", handleParticipantJoined)
        .on("participant-left", handleParticipantLeft)
        .on("error", handleError)
        .on("left-meeting", handleLeftMeeting)
        .on("app-message", handleAppMessage);

      // 4. Unirse a la sala
      await callObject.join({
        url: newRoomUrl,
        token,
      });

      const agentPresent = Object.values(callObject.participants()).some(
        (participant) => !participant.local,
      );
      if (agentPresent) setCallState("connected");
      else
        connectionTimerRef.current = setTimeout(() => {
          setError("El agente no se ha conectado. Inténtalo más tarde.");
          setCallState("error");
          cleanup();
        }, 30000);
    } catch (err) {
      console.error("Error al iniciar llamada:", err);
      setError(err instanceof Error ? err.message : "Error desconocido");
      setCallState("error");
    }
  };

  const handleJoinedMeeting = async () => {
    console.log("✅ Conectado a la sala");

    // Configurar análisis de audio para detectar cuando habla el usuario
    try {
      const stream = callObjectRef.current?.participants().local.tracks.audio.persistentTrack;
      if (stream) {
        audioContextRef.current = new AudioContext();
        const source = audioContextRef.current.createMediaStreamSource(new MediaStream([stream]));
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
        source.connect(analyserRef.current);

        detectSpeech();
      }
    } catch (err) {
      console.error("Error al configurar análisis de audio:", err);
    }
  };

  const handleParticipantJoined = (event: { participant: DailyParticipant }) => {
    if (!event.participant.local) {
      if (connectionTimerRef.current) clearTimeout(connectionTimerRef.current);
      setCallState("connected");
    }
  };

  const handleParticipantLeft = (event: { participant: DailyParticipant }) => {
    if (!event.participant.local) {
      setError("El agente se ha desconectado.");
      setCallState("error");
      cleanup();
    }
  };

  const handleError = (event: unknown) => {
    console.error("❌ Error en llamada:", event);
    setError("Error en la llamada. Por favor, intenta de nuevo.");
    setCallState("error");
  };

  const handleLeftMeeting = () => {
    console.log("📴 Llamada terminada");
    setCallState("ended");
    cleanup();
  };

  const handleAppMessage = (event: DailyEventObjectAppMessage) => {
    // Mensajes del backend (transcripciones, respuestas AI)
    const { data } = event;

    if (data.type === "transcription") {
      addTranscriptEntry("user", data.text);
    } else if (data.type === "ai_response") {
      addTranscriptEntry("assistant", data.text);
      speakText(data.text);
    }
  };

  const detectSpeech = () => {
    if (!analyserRef.current) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const checkAudioLevel = () => {
      if (!analyserRef.current) return;

      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((a, b) => a + b) / bufferLength;

      // Umbral de detección de voz (ajustable)
      if (average > 30) {
        setParticipantState("speaking");
      } else {
        setParticipantState("listening");
      }

      animationFrameRef.current = requestAnimationFrame(checkAudioLevel);
    };

    checkAudioLevel();
  };

  const speakText = (text: string) => {
    setParticipantState("thinking");

    // Usar Web Speech API para TTS (gratis)
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-ES";
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      // Buscar voz en español
      const voices = window.speechSynthesis.getVoices();
      const spanishVoice = voices.find((voice) => voice.lang.startsWith("es"));
      if (spanishVoice) {
        utterance.voice = spanishVoice;
      }

      utterance.onend = () => {
        setParticipantState("listening");
      };

      utterance.onerror = (error) => {
        console.error("Error en TTS:", error);
        setParticipantState("listening");
      };

      window.speechSynthesis.speak(utterance);
    } else {
      console.warn("Web Speech API no disponible");
      setParticipantState("listening");
    }
  };

  const endCall = async () => {
    if (callObjectRef.current) {
      await callObjectRef.current.leave();
    }
    setCallState("ended");
    cleanup();
  };

  const addTranscriptEntry = (role: "user" | "assistant", text: string) => {
    setTranscript((prev) => [
      ...prev,
      {
        role,
        text,
        timestamp: new Date(),
      },
    ]);
  };

  const getStateIcon = () => {
    switch (participantState) {
      case "listening":
        return "👂";
      case "speaking":
        return "🗣️";
      case "thinking":
        return "🤔";
    }
  };

  const getStateText = () => {
    switch (participantState) {
      case "listening":
        return "Escuchando...";
      case "speaking":
        return "Tú estás hablando";
      case "thinking":
        return "Agente respondiendo...";
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-outline-variant bg-surface-container-lowest text-on-surface shadow-lg">
      {/* Header */}
      <div className="bg-primary p-6 text-white">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">Llamada con SEMTA</h2>
            <p className="text-on-primary/85 text-sm mt-1">
              Conversación en tiempo real con inteligencia artificial
            </p>
          </div>
          {onClose && (
            <ControlButton
              onClick={onClose}
              className="text-white hover:text-green-200 transition-colors"
              aria-label="Cerrar"
            >
              <AppIcon name="close" className="text-[24px]" />
            </ControlButton>
          )}
        </div>
      </div>

      {/* Estado de la llamada */}
      <div className="p-6 bg-surface-container-low">
        {callState === "idle" && (
          <div className="text-center">
            <div className="mb-6">
              <div className="w-24 h-24 mx-auto bg-primary/10 rounded-full flex items-center justify-center text-5xl">
                📞
              </div>
            </div>
            <h3 className="text-xl font-semibold text-on-surface mb-2">¿Listo para llamar?</h3>
            <p className="text-on-surface-variant mb-6">
              Habla directamente con nuestro agente inteligente. La llamada es 100% gratuita.
            </p>
            <ControlButton
              onClick={startCall}
              className="bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors shadow-md"
            >
              Iniciar Llamada
            </ControlButton>
          </div>
        )}

        {callState === "connecting" && (
          <div className="text-center">
            <div className="mb-4">
              <div className="w-16 h-16 mx-auto border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-on-surface font-medium">Conectando...</p>
          </div>
        )}

        {callState === "connected" && (
          <div className="text-center">
            <div className="mb-4">
              <div className="w-24 h-24 mx-auto bg-primary/10 rounded-full flex items-center justify-center text-5xl animate-pulse">
                {getStateIcon()}
              </div>
            </div>
            <p className="text-lg font-semibold text-on-surface mb-2">{getStateText()}</p>
            <div className="flex items-center justify-center gap-2 text-sm text-on-surface-variant">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>Llamada activa</span>
            </div>
          </div>
        )}

        {callState === "ended" && (
          <div className="text-center">
            <div className="mb-6">
              <div className="w-24 h-24 mx-auto bg-surface-container rounded-full flex items-center justify-center text-5xl">
                ✅
              </div>
            </div>
            <h3 className="text-xl font-semibold text-on-surface mb-2">Llamada finalizada</h3>
            <p className="text-on-surface-variant mb-6">
              Gracias por usar nuestro servicio de llamadas.
            </p>
            <ControlButton
              onClick={() => {
                setCallState("idle");
                setTranscript([]);
              }}
              className="bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors"
            >
              Llamar de Nuevo
            </ControlButton>
          </div>
        )}

        {callState === "error" && (
          <div className="text-center">
            <div className="mb-6">
              <div className="w-24 h-24 mx-auto bg-red-100 rounded-full flex items-center justify-center text-5xl">
                ⚠️
              </div>
            </div>
            <h3 className="text-xl font-semibold text-on-surface mb-2">Error en la llamada</h3>
            <p className="text-red-600 mb-6">{error}</p>
            <ControlButton
              onClick={() => {
                setCallState("idle");
                setError("");
              }}
              className="bg-primary text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-container transition-colors"
            >
              Intentar de Nuevo
            </ControlButton>
          </div>
        )}
      </div>

      {/* Transcripción */}
      {callState === "connected" && transcript.length > 0 && (
        <div className="flex-1 overflow-auto p-6">
          <h3 className="text-sm font-semibold text-on-surface-variant mb-4 uppercase">
            Transcripción
          </h3>
          <div className="space-y-3">
            {transcript.map((entry, index) => (
              <div
                key={index}
                className={`flex ${entry.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    entry.role === "user"
                      ? "bg-primary/10 text-on-surface"
                      : "bg-surface-container text-on-surface"
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-semibold">
                      {entry.role === "user" ? "Tú" : "SEMTA"}
                    </span>
                    <span className="text-xs text-on-surface-variant">
                      {entry.timestamp.toLocaleTimeString("es-ES", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-sm">{entry.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controles de llamada */}
      {callState === "connected" && (
        <div className="p-6 bg-surface-container-low border-t">
          <ControlButton
            onClick={endCall}
            className="w-full bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
          >
            <AppIcon name="call_end" className="text-[20px]" />
            Finalizar Llamada
          </ControlButton>
        </div>
      )}
    </div>
  );
}
