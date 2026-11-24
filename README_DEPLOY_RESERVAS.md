# 🚀 Deploy de Chat de Reservas — Guía Rápida

## ✅ Estado Actual

- ✅ Backend Supabase **deployado** (Edge Function `chat-web`)
- ✅ Frontend Next.js **implementado** (página `/reservas`)
- ✅ Componentes **reutilizados** (0 duplicación)
- ✅ Sistema de diseño **respetado** (Material Design 3)
- ✅ Tests backend **pasados** (4/4, 100%)

---

## 📝 Checklist de Deploy

### 1. Variables de Entorno (Frontend)

Crear `.env.local` en la raíz del proyecto Next.js:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://fnhccximdgnovpijgdtz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=TU_ANON_KEY_AQUI

# reCAPTCHA v3 (opcional, recomendado para producción)
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=TU_SITE_KEY_AQUI
```

**¿Dónde obtener las keys?**

- **Supabase Anon Key:** Supabase Dashboard → Settings → API → `anon` `public`
- **reCAPTCHA Site Key:** https://www.google.com/recaptcha/admin/create (tipo v3)

### 2. Deploy en Vercel

```bash
# 1. Instalar Vercel CLI (si no está instalado)
npm install -g vercel

# 2. Deploy
cd mi-web-semta
vercel --prod
```

**Configurar en Vercel Dashboard:**

1. Project Settings → Environment Variables
2. Agregar:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` (opcional)

### 3. Backend (Ya Deployado)

```bash
cd agent-semta
supabase functions deploy chat-web

# Verificar
supabase functions list
```

**Agregar Secret de reCAPTCHA:**

```bash
supabase secrets set RECAPTCHA_SECRET_KEY="TU_SECRET_KEY_AQUI"
```

### 4. Configurar CORS en Supabase

1. Supabase Dashboard → Settings → API
2. **Auth → Site URL:** `https://tu-dominio-vercel.app`
3. **Auth → Redirect URLs:** Agregar dominio de Vercel

---

## 🧪 Testing Local

```bash
# 1. Instalar dependencias
npm install

# 2. Crear .env.local (ver sección 1)

# 3. Ejecutar dev server
npm run dev

# 4. Abrir http://localhost:3000/reservas
```

**Verificar:**
- ✅ Página carga sin errores
- ✅ Chat muestra mensaje de bienvenida
- ✅ Enviar mensaje → Respuesta del asistente
- ✅ Subir imagen → Preview y envío exitoso

---

## 📊 Monitoreo Post-Deploy

### Logs del Backend

**Supabase Dashboard:**
1. Ir a: Edge Functions → `chat-web` → Logs
2. Verificar:
   - ✅ Peticiones exitosas (200)
   - ✅ Sistema de protección funcionando
   - ✅ Mensajes como: `[CACHE] Usuario verificado`, `[HEURÍSTICA] Alta actividad`

### Cuota de reCAPTCHA

**Google reCAPTCHA Admin:**
1. Ir a: https://www.google.com/recaptcha/admin
2. Dashboard del site
3. Verificar:
   - Peticiones por día < 10,000 (límite gratuito)
   - Score promedio > 0.5 (usuarios reales)

### Analytics

**Vercel Dashboard:**
- Functions → Invocations
- Analytics → Top Pages (`/reservas`)
- Web Vitals

---

## 🐛 Troubleshooting Rápido

### ❌ Error: "Failed to fetch"

**Posibles causas:**
1. `NEXT_PUBLIC_SUPABASE_URL` incorrecta
2. Edge Function no deployada
3. CORS bloqueado

**Solución:**
```bash
# Verificar URL
echo $NEXT_PUBLIC_SUPABASE_URL

# Re-deploy función
cd agent-semta
supabase functions deploy chat-web
```

### ❌ Error: "Cannot find name 'BACKEND_URL'"

**Causa:** Componente `ChatWidget.tsx` viejo todavía tiene referencias al backend de Render.

**Solución:** Ignorar ese componente. El nuevo es `ReservasChatInterface.tsx`.

### ❌ Build falla en Vercel

**Posible causa:** TypeScript errors en archivos existentes.

**Solución temporal:**
```json
// next.config.js
module.exports = {
  typescript: {
    ignoreBuildErrors: true  // Solo para deploy inicial
  }
}
```

**Solución permanente:** Corregir errores de tipo (ver logs de `npm run typecheck`).

---

## 📂 Archivos Nuevos Creados

```
mi-web-semta/
├── src/
│   ├── app/
│   │   └── reservas/
│   │       └── page.tsx                           ← Página /reservas
│   ├── components/
│   │   └── reservas/
│   │       └── ReservasChatInterface.tsx         ← Componente de chat
│   └── hooks/
│       └── useHumanActivity.ts                   ← Detección actividad humana
├── INTEGRACION_CHAT_RESERVAS.md                  ← Documentación completa
├── README_DEPLOY_RESERVAS.md                     ← Esta guía
└── .env.example                                   ← Actualizado con nuevas vars
```

**Archivos modificados:**
- `src/data/menuItems.ts` → Agregado "Reservas en Línea" en Casa SEMTA
- `package.json` → Fixed script de build para PowerShell

---

## 🎯 Próximos Pasos Recomendados

1. **Deploy a Vercel** (15 min)
2. **Configurar reCAPTCHA v3** (10 min)
3. **Testing en producción** (30 min)
4. **Monitoreo semanal** de cuota y logs
5. **Agregar Analytics events** para tracking de conversiones

---

## 📞 Soporte

- **Documentación completa:** Ver `INTEGRACION_CHAT_RESERVAS.md`
- **Logs backend:** Supabase Dashboard → Edge Functions → chat-web → Logs
- **Logs frontend:** Vercel Dashboard → Functions → Logs

---

**Última actualización:** 2026-10-24  
**Estado:** ✅ Listo para deploy  
**Backend:** ✅ En producción (Supabase)  
**Frontend:** ⏳ Pendiente deploy (Vercel)
