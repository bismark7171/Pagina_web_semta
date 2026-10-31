/**
 * Servicio centralizado para gestionar múltiples backends con failover automático
 * 
 * Prioridad de backends:
 * 1. Back4App (primario) - 60 min/día, cold start 10-30s
 * 2. Render (secundario) - 750h/mes, cold start 30-90s
 */

interface BackendConfig {
  url: string;
  priority: number;
  timeout: number; // en milisegundos
  name: string;
}

const BACKENDS: BackendConfig[] = [
  {
    url: "https://agent-semta-backend.onrender.com", // Cambiar a Back4App después del deploy
    priority: 1,
    timeout: 5000, // 5 segundos
    name: "Back4App",
  },
  {
    url: "https://agent-semta-backend.onrender.com",
    priority: 2,
    timeout: 90000, // 90 segundos
    name: "Render",
  },
];

let activeBackend: BackendConfig | null = null;
let lastCheck: Date | null = null;
const CACHE_VALIDITY = 5 * 60 * 1000; // 5 minutos

/**
 * Obtiene el backend activo con failover automático
 * 
 * 1. Intenta backend primario (Back4App) con timeout de 5s
 * 2. Si falla, intenta secundario (Render) con timeout de 90s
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
  throw new Error(
    "Servicio temporalmente no disponible.\nPor favor, intenta en unos minutos."
  );
}

/**
 * Verifica salud de un backend mediante health check
 */
async function checkBackendHealth(backend: BackendConfig): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), backend.timeout);

    const response = await fetch(`${backend.url}/health`, {
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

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
  const wsUrl = backend.url.replace("https://", "wss://");
  console.log(`🔌 WebSocket URL: ${wsUrl}`);
  return wsUrl;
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

  const results = await Promise.all(
    BACKENDS.map((backend) => checkBackendWithDetails(backend))
  );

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
async function checkBackendWithDetails(
  backend: BackendConfig
): Promise<BackendStatus> {
  const startTime = Date.now();

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), backend.timeout);

    const response = await fetch(`${backend.url}/health`, {
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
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
  }
}
