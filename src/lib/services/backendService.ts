/**
 * Servicio centralizado para gestionar múltiples backends con failover automático
 *
 * Prioridad de backends:
 * 1. Render (primario) - 750h/mes con wake-up strategy, estable
 * 2. Supabase Edge Functions (secundario) - 2M invocaciones/mes, respaldo gratuito
 */

interface BackendConfig {
  url: string;
  priority: number;
  timeout: number; // en milisegundos
  name: string;
}

const BACKENDS: BackendConfig[] = [
  {
    url: "https://agent-semta-backend.onrender.com",
    priority: 1,
    timeout: 90000, // 90 segundos (Render cold start)
    name: "Render",
  },
  {
    url: "https://fnhccximdgnovpijgdtz.supabase.co/functions/v1",
    priority: 2,
    timeout: 10000, // 10 segundos
    name: "Supabase",
  },
];

let activeBackend: BackendConfig | null = null;
let lastCheck: Date | null = null;
const CACHE_VALIDITY = 5 * 60 * 1000; // 5 minutos

/**
 * Obtiene el backend activo con failover automático
 *
 * 1. Intenta backend primario (Render) con timeout de 90s
 * 2. Si falla, intenta secundario (Supabase) con timeout de 10s
 * 3. Si ambos fallan, lanza excepción
 *
 * Cachea el resultado por 5 minutos para evitar verificaciones constantes
 */
export async function getActiveBackend(): Promise<BackendConfig> {
  // Verificar caché
  if (activeBackend && lastCheck && Date.now() - lastCheck.getTime() < CACHE_VALIDITY) {
    console.log(`📦 Usando backend cacheado: ${activeBackend.name}`);
    return activeBackend;
  }

  // Probar backends en orden de prioridad
  for (const backend of BACKENDS.sort((a, b) => a.priority - b.priority)) {
    console.log(`🔍 Probando ${backend.name} (${backend.url})...`);

    if (await checkBackendHealth(backend)) {
      console.log(`✅ ${backend.name} activo`);
      activeBackend = backend;
      lastCheck = new Date();
      return backend;
    }

    console.warn(`❌ ${backend.name} no disponible`);
  }

  // Ninguno disponible
  console.error("❌ Ningún backend disponible");
  throw new Error("Servicio temporalmente no disponible.\nPor favor, intenta en unos minutos.");
}

/**
 * Verifica salud de un backend mediante health check
 */
async function checkBackendHealth(backend: BackendConfig): Promise<boolean> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), backend.timeout);
  try {
    const response = await fetch(`${backend.url}/health`, {
      signal: controller.signal,
    });

    const isHealthy = response.ok;

    if (isHealthy) {
      console.log(`Backend ${backend.name} respondió OK`);
    }

    return isHealthy;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      console.error(`⏱️ Timeout en ${backend.name} (${backend.timeout}ms)`);
    } else {
      console.error(`Backend ${backend.name} error:`, error);
    }
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fuerza re-check de backends (útil después de error)
 *
 * Llamar esto cuando:
 * - Ocurre un error en una petición
 * - Se quiere forzar verificación de backends
 */
export function forceRecheckBackends(): void {
  console.log("🔄 Forzando re-check de backends");
  activeBackend = null;
  lastCheck = null;
}

/**
 * Obtiene URL de WebSocket del backend activo
 */
export async function getWebSocketUrl(): Promise<string> {
  const backend = await getActiveBackend();
  // Las Edge Functions ofrecen HTTP; no implementan el WebSocket /ws de Python.
  if (backend.name !== "Render") {
    throw new Error("El chat en tiempo real no está disponible. Usa el chat de reservas.");
  }
  return backend.url.replace(/^https:/, "wss:").replace(/^http:/, "ws:") + "/ws";
}

/**
 * Obtiene URL HTTP del backend activo
 */
export async function getHttpUrl(): Promise<string> {
  const backend = await getActiveBackend();
  return backend.url;
}

/**
 * Estado de un backend
 */
export interface BackendStatus {
  name: string;
  url: string;
  isOnline: boolean;
  responseTime: number; // en milisegundos
  lastCheck: Date;
  error?: string;
}

/**
 * Verifica el estado de todos los backends
 *
 * Útil para pantallas de administración/monitoreo
 */
export async function checkAllBackends(): Promise<Map<string, BackendStatus>> {
  console.log("🔍 Verificando estado de todos los backends...");

  const results = await Promise.all(BACKENDS.map((backend) => checkBackendWithDetails(backend)));

  const statusMap = new Map<string, BackendStatus>();
  results.forEach((status, index) => {
    const key = index === 0 ? "primary" : "secondary";
    statusMap.set(key, status);
  });

  return statusMap;
}

/**
 * Verifica backend con detalles de respuesta
 */
async function checkBackendWithDetails(backend: BackendConfig): Promise<BackendStatus> {
  const startTime = Date.now();

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), backend.timeout);
  try {
    const response = await fetch(`${backend.url}/health`, {
      signal: controller.signal,
    });

    const responseTime = Date.now() - startTime;

    return {
      name: backend.name,
      url: backend.url,
      isOnline: response.ok,
      responseTime,
      lastCheck: new Date(),
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;

    return {
      name: backend.name,
      url: backend.url,
      isOnline: false,
      responseTime,
      lastCheck: new Date(),
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
