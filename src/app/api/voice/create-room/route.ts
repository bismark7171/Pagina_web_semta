import { NextResponse } from "next/server";
import { createVoiceRoom } from "@/lib/services/voiceRoomService";
import { allowRequest } from "@/lib/services/requestLimit";
export async function POST(request: Request) {
  // Permitir orígenes localhost en desarrollo
  const origin = request.headers.get("origin");
  const requestUrl = new URL(request.url);
  const isLocalhost =
    requestUrl.hostname === "localhost" ||
    requestUrl.hostname === "0.0.0.0" ||
    requestUrl.hostname === "127.0.0.1";

  if (origin && !isLocalhost && origin !== requestUrl.origin)
    return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "anonymous";
  if (!allowRequest(`voice:${address}`, 3, 60000))
    return NextResponse.json(
      { error: "Espera un minuto antes de volver a llamar." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  try {
    return NextResponse.json(await createVoiceRoom());
  } catch {
    return NextResponse.json(
      { error: "No se pudo conectar con el servicio de voz. Inténtalo más tarde." },
      { status: 503 },
    );
  }
}
