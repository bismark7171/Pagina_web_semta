// Límite local por instancia. El despliegue debe complementar este control en el perímetro.
const windows = new Map<string, { count: number; expires: number }>();
export function allowRequest(
  key: string,
  max: number,
  windowMs: number,
  now = Date.now(),
): boolean {
  for (const [id, entry] of windows) if (entry.expires <= now) windows.delete(id);
  const entry = windows.get(key);
  if (!entry) {
    if (windows.size >= 10000) return false;
    windows.set(key, { count: 1, expires: now + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count++;
  return true;
}
