/**
 * Un nombre de icono que no está en el registro se dibuja como "?".
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AppIcon } from "@/components/ui/AppIcon";

function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((nombre) => {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) return archivos(ruta);
    return /\.tsx?$/.test(ruta) ? [ruta] : [];
  });
}

describe("Iconos", () => {
  it("todos los nombres escritos en las pantallas están registrados", () => {
    const usados = new Set(
      archivos(join(process.cwd(), "src")).flatMap((ruta) =>
        [
          ...readFileSync(ruta, "utf8").matchAll(
            /(?:<MaterialIcon\s+name=|\b(?:icon|icono)\s*[:=]\s*)"([a-z0-9_]+)"/g,
          ),
        ].map((m) => m[1]),
      ),
    );
    const sinRegistrar = [...usados].filter((nombre) => {
      if (nombre === "help") return false;
      const { container } = render(<AppIcon name={nombre} />);
      return container.querySelector(".lucide-circle-help, .lucide-circle-question-mark") !== null;
    });
    expect(usados.size).toBeGreaterThan(20);
    expect(sinRegistrar).toEqual([]);
  });
});
