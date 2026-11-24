import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");
const GROQ_API_URL = "https://api.groq.com/openai/v1";

interface CallRequest {
  roomName: string;
  roomUrl: string;
  action: "join" | "respond";
  transcription?: string;
}

serve(async (req) => {
  // CORS headers
  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };

  // Handle OPTIONS (preflight)
  if (req.method === "OPTIONS") {
    return new Response(null, { headers, status: 200 });
  }

  try {
    const body: CallRequest = await req.json();
    const { roomName, action, transcription } = body;

    console.log(`[voice-call] Action: ${action}, Room: ${roomName}`);

    // ═══════════════════════════════════════════════════════════
    // Acción 1: Unirse a sala (cuando usuario inicia llamada)
    // ═══════════════════════════════════════════════════════════
    if (action === "join") {
      console.log(`[join] Bot uniéndose a sala ${roomName}`);

      return new Response(
        JSON.stringify({
          success: true,
          message: "Bot unido a la sala (simulado)",
        }),
        { headers, status: 200 },
      );
    }

    // ═══════════════════════════════════════════════════════════
    // Acción 2: Generar respuesta IA (Groq llama3.1-70b)
    // ═══════════════════════════════════════════════════════════
    if (action === "respond" && transcription) {
      console.log(`[respond] Generando respuesta para: "${transcription}"`);

      // Llamar a Groq llama3.1-70b-versatile (nuevo modelo)
      const chatResponse = await fetch(`${GROQ_API_URL}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "allam-2-7b",
          messages: [
            {
              role: "system",
              content:
                "Eres el agente virtual de SEMTA, un centro de capacitación en Bolivia. IMPORTANTE: Responde SIEMPRE en español. Sé breve, amigable y profesional. Limita tus respuestas a máximo 50 palabras para que sean fáciles de escuchar. Responde en español de Bolivia.",
            },
            {
              role: "user",
              content: transcription,
            },
          ],
          temperature: 0.7,
          max_tokens: 150,
        }),
      });

      if (!chatResponse.ok) {
        const errorText = await chatResponse.text();
        throw new Error(`Groq Chat error: ${errorText}`);
      }

      const chatData = await chatResponse.json();
      const aiResponse = chatData.choices[0].message.content;

      console.log(`[respond] IA responde: "${aiResponse}"`);

      return new Response(
        JSON.stringify({
          success: true,
          response: aiResponse,
        }),
        { headers, status: 200 },
      );
    }

    // ═══════════════════════════════════════════════════════════
    // Acción desconocida
    // ═══════════════════════════════════════════════════════════
    return new Response(
      JSON.stringify({
        success: false,
        error: "Acción desconocida o datos faltantes",
      }),
      { headers, status: 400 },
    );
  } catch (error) {
    console.error("[voice-call] Error:", error);

    return new Response(
      JSON.stringify({
        success: false,
        error: error instanceof Error ? error.message : "Error desconocido",
      }),
      { headers, status: 500 },
    );
  }
});
