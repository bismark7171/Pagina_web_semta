const DAILY_API_URL = "https://api.daily.co/v1";
export async function createVoiceRoom() {
  const key = process.env.DAILY_API_KEY;
  const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key || !supabase || !anonKey) throw new Error("Servicio de voz no disponible");
  const headers = { "Content-Type": "application/json", Authorization: `Bearer ${key}` };
  const expires = Math.floor(Date.now() / 1000) + 600;
  let roomName: string | undefined;
  const request = async (url: string, init: RequestInit) => {
    const response = await fetch(url, { ...init, signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error("Servicio de voz no disponible");
    return response;
  };
  try {
    const room = await (
      await request(`${DAILY_API_URL}/rooms`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          properties: {
            exp: expires,
            enable_chat: false,
            enable_screenshare: false,
            enable_recording: false,
            enable_knocking: false,
            start_video_off: true,
            start_audio_off: false,
            max_participants: 2,
          },
        }),
      })
    ).json();
    if (typeof room.name !== "string" || typeof room.url !== "string")
      throw new Error("Respuesta de sala inválida");
    roomName = room.name;
    const access = await (
      await request(`${DAILY_API_URL}/meeting-tokens`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          properties: { room_name: roomName, exp: expires, is_owner: false, user_name: "Usuario" },
        }),
      })
    ).json();
    if (typeof access.token !== "string") throw new Error("Respuesta de acceso inválida");
    const joined = await (
      await request(`${supabase}/functions/v1/voice-call`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${anonKey}` },
        body: JSON.stringify({ roomName, roomUrl: room.url, action: "join" }),
      })
    ).json();
    if (joined.error || joined.success === false) throw new Error("El agente no está disponible");
    return { roomUrl: room.url, roomName, token: access.token };
  } catch (error) {
    if (roomName) {
      try {
        await request(`${DAILY_API_URL}/rooms/${encodeURIComponent(roomName)}`, {
          method: "DELETE",
          headers,
        });
      } catch {
        /* La sala también caduca a los diez minutos. */
      }
    }
    throw error;
  }
}
