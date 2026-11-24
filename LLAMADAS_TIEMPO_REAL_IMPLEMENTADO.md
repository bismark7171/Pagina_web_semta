# Llamadas de Voz en Tiempo Real - Daily.co + Groq

## 📞 Implementación completa - Opción A (100% gratis)

Sistema de llamadas de voz bidireccionales en tiempo real con IA, usando:
- **Daily.co**: WebRTC (10,000 min/mes gratis)
- **Groq**: Whisper STT + llama3-70b (gratis)
- **Web Speech API**: TTS del navegador (gratis)

---

## 🎯 Arquitectura

```
Usuario (navegador)
    ↓ WebRTC audio
Daily.co Room
    ↓ Webhook
Supabase Edge Function (voice-call)
    ↓ Audio → Text
Groq Whisper (STT)
    ↓ Text → AI Response
Groq llama3-70b
    ↓ Text → Audio
Web Speech API (TTS navegador)
    ↓ Audio playback
Usuario escucha respuesta
```

---

## 📂 Archivos creados

### 1. Frontend (Next.js)

#### `src/components/voice/RealTimeVoiceCall.tsx`
Componente React con:
- Integración Daily.co WebRTC
- Detección de voz del usuario (analyser de Web Audio API)
- Estados: idle, connecting, connected, ended, error
- Estados de participante: listening, speaking, thinking
- Transcripción en tiempo real
- TTS con Web Speech API (español)
- Controles de llamada (iniciar/finalizar)

#### `src/app/llamar/page.tsx` (actualizado)
- Cambiado `VoiceCallInterface` → `RealTimeVoiceCall`
- Mantiene diseño Material 3 con PageHero

#### `src/app/api/voice/create-room/route.ts`
API endpoint Next.js para:
1. Crear sala temporal Daily.co (expira en 10 min)
2. Generar token de acceso para usuario
3. Notificar backend Supabase para que bot se una

### 2. Variables de entorno

Agregadas a `.env.local`:
```bash
# Daily.co
NEXT_PUBLIC_DAILY_API_KEY=
DAILY_API_KEY=

# Groq
GROQ_API_KEY=
```

### 3. Dependencies

```bash
npm install @daily-co/daily-js
```

**Instalado:** ✅ `@daily-co/daily-js` (42 paquetes, 1 minuto)

---

## 🔧 Configuración requerida

### 1. Obtener API keys

#### Daily.co (10k min/mes gratis)
1. Ir a: https://dashboard.daily.co/
2. Crear cuenta gratuita
3. Ir a: https://dashboard.daily.co/developers
4. Copiar **API Key**
5. Agregar a `.env.local`:
   ```bash
   NEXT_PUBLIC_DAILY_API_KEY=tu_key_aqui
   DAILY_API_KEY=tu_key_aqui
   ```

#### Groq (gratis, sin límites documentados)
1. Ir a: https://console.groq.com/keys
2. Crear cuenta (con GitHub/Google)
3. Crear nueva API key
4. Agregar a `.env.local`:
   ```bash
   GROQ_API_KEY=tu_key_aqui
   ```

### 2. Crear Supabase Edge Function

**Pendiente crear:** `supabase/functions/voice-call/index.ts`

Esta función debe:
1. Recibir webhook cuando se crea sala Daily.co
2. Unirse a la sala como "bot"
3. Escuchar audio del usuario en tiempo real
4. Enviar audio a Groq Whisper (transcripción)
5. Enviar texto a Groq llama3-70b (respuesta IA)
6. Enviar respuesta de vuelta al cliente via Daily.co app-message
7. Cliente reproduce audio con Web Speech API TTS

**Código de ejemplo:**

```typescript
// supabase/functions/voice-call/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

const DAILY_API_KEY = Deno.env.get('DAILY_API_KEY');
const GROQ_API_KEY = Deno.env.get('GROQ_API_KEY');

serve(async (req) => {
  const { roomName, roomUrl, action } = await req.json();

  if (action === 'join') {
    // 1. Unirse a la sala Daily.co como bot
    const joinResponse = await fetch(roomUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DAILY_API_KEY}`,
      },
    });

    // 2. Configurar procesamiento de audio en tiempo real
    // (esto requiere un worker persistente o webhook de Daily.co)

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  return new Response('OK', { status: 200 });
});
```

---

## 🚀 Cómo funciona

### Flujo de la llamada

1. **Usuario presiona "Iniciar Llamada"**
   ```typescript
   startCall() → POST /api/voice/create-room
   ```

2. **Backend crea sala Daily.co**
   ```
   Daily.co API → Crea sala temporal (10 min)
   Daily.co API → Genera token de acceso
   ```

3. **Cliente se une a la sala**
   ```typescript
   DailyIframe.createCallObject()
   callObject.join({ url, token })
   ```

4. **Detección de voz del usuario**
   ```typescript
   AudioContext + AnalyserNode
   → detecta cuando usuario habla
   → cambia estado a "speaking"
   ```

5. **Procesamiento en backend**
   ```
   Usuario habla → Daily.co → Webhook Supabase
   → Groq Whisper (audio→texto)
   → Groq llama3-70b (texto→respuesta)
   → Envía respuesta via app-message
   ```

6. **Cliente reproduce respuesta**
   ```typescript
   handleAppMessage() → speakText()
   → Web Speech API TTS (español)
   → Usuario escucha respuesta
   ```

---

## 📊 Características técnicas

### WebRTC con Daily.co
- ✅ Audio bidireccional de baja latencia
- ✅ 10,000 minutos gratis/mes (≈166 horas)
- ✅ Sin instalación de app
- ✅ Funciona en Chrome, Edge, Safari, Firefox
- ✅ Salas temporales (auto-expiran en 10 min)

### Detección de voz
```typescript
// Web Audio API - Analiza frecuencias de audio
analyserRef.current.getByteFrequencyData(dataArray);
const average = dataArray.reduce((a, b) => a + b) / bufferLength;

if (average > 30) {
  setParticipantState('speaking'); // Usuario habla
} else {
  setParticipantState('listening'); // Usuario escucha
}
```

### Text-to-Speech (TTS)
```typescript
// Web Speech API - Voz del navegador (gratis)
const utterance = new SpeechSynthesisUtterance(text);
utterance.lang = 'es-ES';
utterance.rate = 1.0;
utterance.pitch = 1.0;

// Busca voz en español disponible
const voices = window.speechSynthesis.getVoices();
const spanishVoice = voices.find(voice => voice.lang.startsWith('es'));
if (spanishVoice) {
  utterance.voice = spanishVoice;
}

window.speechSynthesis.speak(utterance);
```

**Calidad de voz:**
- ⚠️ Depende del navegador y sistema operativo
- ✅ Chrome (Windows): Voz "Microsoft Helena - Spanish (Spain)"
- ✅ Edge (Windows): Voz "Microsoft Elena - Spanish (Spain)"
- ✅ Safari (macOS/iOS): Voz "Mónica - Spanish (Spain)"
- ⚠️ Suena más robótica que ElevenLabs, pero funcional

---

## 🧪 Testing

### Test frontend local

```bash
cd c:\Users\desk\StudioProjects\Sitio_web_semta\mi-web-semta
npm run dev
```

Abrir: http://localhost:3000/llamar

**Verificar:**
1. ✅ Botón "Iniciar Llamada" visible
2. ✅ Al presionar, cambia a "Conectando..."
3. ✅ Si NO hay API keys configuradas → Error: "DAILY_API_KEY no configurada"
4. ✅ Si SÍ hay API keys → Crea sala y se conecta

### Test con Python (pendiente)

Crear `test_voice_realtime.py` en proyecto `agent-semta`:

```python
# test_voice_realtime.py
import pytest
import requests
import time
from datetime import datetime

DAILY_API_KEY = "tu_daily_key_aqui"
DAILY_API_URL = "https://api.daily.co/v1"

def test_crear_sala_daily():
    """Test 1: Crear sala temporal en Daily.co"""
    response = requests.post(
        f"{DAILY_API_URL}/rooms",
        headers={
            "Authorization": f"Bearer {DAILY_API_KEY}",
            "Content-Type": "application/json"
        },
        json={
            "properties": {
                "exp": int(time.time()) + 600,  # 10 min
                "max_participants": 2
            }
        }
    )
    
    assert response.status_code == 200
    data = response.json()
    assert "url" in data
    assert "name" in data
    print(f"✅ Sala creada: {data['url']}")
    return data

def test_groq_whisper():
    """Test 2: Transcribir audio con Groq Whisper"""
    # TODO: Implementar test de STT
    pass

def test_groq_llama3():
    """Test 3: Respuesta de IA con Groq llama3-70b"""
    # TODO: Implementar test de AI
    pass

def test_flujo_completo():
    """Test 4: Flujo completo de llamada"""
    # TODO: Implementar test end-to-end
    pass

if __name__ == "__main__":
    pytest.main([__file__, "-v", "-s"])
```

---

## 💰 Costos (Opción A - 100% gratis)

| Servicio | Límite Gratis | Costo Extra | Uso Esperado |
|----------|---------------|-------------|--------------|
| **Daily.co** | 10,000 min/mes | $0.002/min | 🟢 0h Render |
| **Groq Whisper** | Ilimitado (por ahora) | Gratis | 🟢 0h Render |
| **Groq llama3-70b** | Ilimitado (por ahora) | Gratis | 🟢 0h Render |
| **Web Speech TTS** | Ilimitado | Gratis | 🟢 0 costo |
| **Supabase Edge Function** | 2M invocaciones/mes | $0 | 🟢 ~0.1% uso |

**Total:** $0/mes (hasta 10,000 min de llamadas)

**Si se excede 10,000 min:**
- Daily.co cobra $0.002/min = $0.12/hora
- Ejemplo: 15,000 min/mes = 5,000 min extra = $10/mes

**Comparación con otras opciones:**
- ✅ **Opción A (actual)**: $0-10/mes (TTS navegador, calidad media)
- ⚠️ **Opción B**: $0-20/mes (ElevenLabs TTS, voz profesional)
- ❌ **Opción C**: $2.55-25/mes (Twilio, llamadas telefónicas reales)

---

## 🎨 UI/UX

### Estados visuales

| Estado | Icono | Descripción |
|--------|-------|-------------|
| `idle` | 📞 | Listo para llamar |
| `connecting` | 🔄 | Conectando a sala... |
| `connected` → `listening` | 👂 | Escuchando (usuario callado) |
| `connected` → `speaking` | 🗣️ | Usuario hablando (audio detectado) |
| `connected` → `thinking` | 🤔 | IA procesando/respondiendo |
| `ended` | ✅ | Llamada finalizada |
| `error` | ⚠️ | Error (muestra mensaje) |

### Transcripción en tiempo real

```
┌─────────────────────────────────────┐
│ [Usuario - 10:30]                   │
│ Hola, quiero reservar un espacio    │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ [SEMTA - 10:30]                     │
│ ¡Claro! ¿Para qué fecha?            │
└─────────────────────────────────────┘
```

---

## 🔒 Seguridad

### Tokens de acceso
- ✅ Daily.co genera tokens temporales (expiran con la sala)
- ✅ Usuario NO puede acceder a otras salas
- ✅ Cada llamada = sala única

### Audio
- ✅ Audio viaja por WebRTC (encriptado)
- ✅ Solo se envía texto transcrito al backend (no audio raw)
- ⚠️ Groq procesa el audio para STT (confiar en Groq)

### Rate limiting
- ⚠️ **Pendiente implementar** en `/api/voice/create-room`
- Recomendado: Máximo 1 sala por usuario cada 30 segundos

---

## 📝 TODOs pendientes

### Alta prioridad
1. ✅ Crear componente `RealTimeVoiceCall.tsx`
2. ✅ Crear API route `/api/voice/create-room`
3. ✅ Instalar `@daily-co/daily-js`
4. ⏳ **Obtener API keys Daily.co y Groq**
5. ⏳ **Crear Supabase Edge Function `voice-call`**
6. ⏳ **Configurar webhook Daily.co → Supabase**
7. ⏳ **Implementar procesamiento audio en tiempo real**

### Media prioridad
8. ⏳ Crear `test_voice_realtime.py`
9. ⏳ Probar flujo completo end-to-end
10. ⏳ Implementar rate limiting en create-room
11. ⏳ Agregar métricas de uso (Vercel Analytics)

### Baja prioridad
12. ⏳ Migrar a ElevenLabs TTS (Opción B) si voz del navegador no satisface
13. ⏳ Agregar grabación de llamadas (opcional, con consentimiento)
14. ⏳ Dashboard de métricas (duración promedio, temas frecuentes)

---

## 🐛 Troubleshooting

### Error: "DAILY_API_KEY no configurada"
**Causa:** Variables de entorno no configuradas.
**Solución:**
1. Obtener API key en https://dashboard.daily.co/developers
2. Agregar a `.env.local`
3. Reiniciar dev server: `npm run dev`

### Error: "No se pudo crear la sala de voz"
**Causa:** Daily.co API rechazó request.
**Solución:**
1. Verificar que API key sea válida
2. Verificar que cuenta Daily.co no haya excedido límites
3. Ver logs en consola del navegador

### Audio no funciona / No escucho respuesta
**Causa 1:** Permisos de micrófono bloqueados.
**Solución:** Habilitar permisos en navegador.

**Causa 2:** Web Speech API no disponible.
**Solución:** Usar Chrome/Edge (mejor compatibilidad).

**Causa 3:** No hay voces en español instaladas.
**Solución:** Descargar voces en configuración del sistema operativo.

### "Conectando..." infinito
**Causa:** Backend Supabase no responde o webhook falla.
**Solución:**
1. Verificar que Edge Function `voice-call` esté desplegada
2. Ver logs en Supabase Dashboard
3. Verificar que GROQ_API_KEY esté configurada en Supabase

---

## 📚 Referencias

- [Daily.co API Docs](https://docs.daily.co/reference/rest-api)
- [Daily.co WebRTC Guide](https://docs.daily.co/guides/products/realtime-audio-video)
- [Groq API Docs](https://console.groq.com/docs)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Web Audio API - AnalyserNode](https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode)

---

## 📈 Próximos pasos

### Inmediato (hoy)
1. **Obtener API keys** (Daily.co + Groq)
2. **Crear Edge Function** en Supabase
3. **Probar llamada completa**

### Corto plazo (esta semana)
4. **Ajustar latencia** (objetivo: <2s)
5. **Mejorar calidad de voz TTS** (probar diferentes voces)
6. **Agregar tests Python**

### Mediano plazo (próximas 2 semanas)
7. **Monitorear uso real** (analytics)
8. **Optimizar costos** (si se acerca a 10k min)
9. **Considerar Opción B** (ElevenLabs) si usuarios piden mejor voz

---

**Fecha de implementación:** 24 de octubre de 2026  
**Estado:** ⏳ Implementado frontend, pendiente backend  
**Próximo milestone:** Obtener API keys y crear Edge Function
