# 🔑 Guía Visual: Obtener API Keys (SIN FALLAR)

## ✅ Paso 1: Daily.co (WebRTC - 10k min gratis/mes)

### 1.1 Registrarse (2 minutos)

1. Abre: **https://dashboard.daily.co/u/signup**

2. Verás 3 opciones de registro:
   - ✅ **"Sign up with Google"** ← USAR ESTA (más rápido)
   - Sign up with GitHub
   - Sign up with email

3. Click en **"Sign up with Google"**

4. Selecciona tu cuenta de Google

5. Te lleva al Dashboard automáticamente

### 1.2 Obtener API Key (1 minuto)

6. En el menú izquierdo, busca: **"Developers"**

7. Click en **"Developers"**

8. Dentro de Developers, verás: **"API Keys"**

9. Click en **"API Keys"**

10. Verás una tabla con tu key:
    ```
    API Key: d4c_xxxxxxxxxxxxxxxxxxxxxxxxxx
    ```

11. Click en el **icono de copiar** 📋 (al lado de la key)

12. **PEGA LA KEY AQUÍ ABAJO** (para no perderla):
    ```
    DAILY_API_KEY=
    ```

---

## ✅ Paso 2: Groq (IA - Whisper + llama3 gratis)

### 2.1 Registrarse (2 minutos)

1. Abre: **https://console.groq.com/login**

2. Click en **"Sign in"** (arriba a la derecha)

3. Verás opciones:
   - ✅ **Continue with Google** ← USAR ESTA
   - Continue with GitHub
   - Continue with email

4. Click en **"Continue with Google"**

5. Selecciona tu cuenta de Google

6. Te lleva al Console de Groq

### 2.2 Crear API Key (1 minuto)

7. En el menú izquierdo, busca: **"API Keys"**

8. Click en **"API Keys"**

9. Click en botón verde: **"Create API Key"**

10. Te pide un nombre, escribe: `semta-voice`

11. Click en **"Submit"** o **"Create"**

12. ⚠️ **IMPORTANTE:** La key aparece UNA SOLA VEZ

13. Verás algo como:
    ```
    gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
    ```

14. Click en **"Copy"** 📋

15. **PEGA LA KEY AQUÍ ABAJO** (NO la pierdas):
    ```
    GROQ_API_KEY=
    ```

16. Click en **"Done"**

---

## ✅ Paso 3: Pegar Keys en .env.local

Una vez tengas ambas keys arriba, ejecuta esto:

```powershell
# Abrir .env.local
code "c:\Users\desk\StudioProjects\Sitio_web_semta\mi-web-semta\.env.local"
```

Busca estas líneas (línea 37-44):

```bash
# Daily.co
NEXT_PUBLIC_DAILY_API_KEY=
DAILY_API_KEY=

# Groq
GROQ_API_KEY=
```

Pega tus keys:

```bash
# Daily.co
NEXT_PUBLIC_DAILY_API_KEY=d4c_tu_key_aqui
DAILY_API_KEY=d4c_tu_key_aqui

# Groq
GROQ_API_KEY=gsk_tu_key_aqui
```

**GUARDAR:** Ctrl+S

---

## ✅ Paso 4: Verificar que funcionan

```powershell
# Terminal en mi-web-semta
cd "c:\Users\desk\StudioProjects\Sitio_web_semta\mi-web-semta"

# Si el servidor está corriendo, detenerlo (Ctrl+C)
# Luego reiniciar:
npm run dev
```

Espera a que diga:
```
ready - started server on 0.0.0.0:3000
```

Abre navegador:
```
http://localhost:3000/llamar
```

Click en **"Iniciar Llamada"**

**Resultado esperado:**
- ✅ Estado cambia a "Conectando..."
- ✅ Luego a "Llamada activa" con icono 👂
- ✅ NO da error de "DAILY_API_KEY no configurada"

---

## 🎉 ¡Listo! Keys configuradas

Siguiente paso: Crear Edge Function en Supabase (15 min)
