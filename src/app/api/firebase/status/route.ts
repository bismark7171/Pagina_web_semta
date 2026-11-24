import { NextResponse } from "next/server";
// Comprobación pública de vida: no revela configuración ni consulta colecciones internas.
export function GET() {
  return NextResponse.json({ status: "ok" }, { headers: { "Cache-Control": "no-store" } });
}
