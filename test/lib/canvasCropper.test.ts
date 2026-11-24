import { describe, it, expect, vi, afterEach } from "vitest";
import { formatBytes, loadImageElement, cropAndOptimizeImage } from "@/lib/canvasCropper";

describe("canvasCropper utility unit tests", () => {
  it("formatBytes formatea 0 bytes correctamente", () => {
    expect(formatBytes(0)).toBe("0 B");
  });

  it("formatBytes formatea kilobytes adecuadamente", () => {
    expect(formatBytes(1024)).toBe("1 KB");
    expect(formatBytes(2048)).toBe("2 KB");
  });

  it("formatBytes formatea megabytes adecuadamente", () => {
    expect(formatBytes(1024 * 1024)).toBe("1 MB");
    expect(formatBytes(5 * 1024 * 1024)).toBe("5 MB");
  });
});

// Las URLs locales se liberan tanto en éxito como en error; las remotas no se revocan.
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function mockImages() {
  const images: Array<{ onload: (() => void) | null; onerror: (() => void) | null; src: string }> =
    [];
  vi.stubGlobal(
    "Image",
    class {
      onload = null;
      onerror = null;
      src = "";
      crossOrigin = "";
      constructor() {
        images.push(this);
      }
    },
  );
  const revoke = vi.fn();
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = vi.fn(() => "blob:semta-test");
      static revokeObjectURL = revoke;
    },
  );
  return { images, revoke };
}
it("libera la URL temporal al cargar un archivo", async () => {
  const { images, revoke } = mockImages();
  const pending = loadImageElement(new File(["imagen"], "foto.png"));
  images[0].onload!();
  await expect(pending).resolves.toBe(images[0]);
  expect(revoke).toHaveBeenCalledExactlyOnceWith("blob:semta-test");
});
it("libera la URL temporal cuando la imagen falla", async () => {
  const { images, revoke } = mockImages();
  const pending = loadImageElement(new File(["inválida"], "foto.png"));
  images[0].onerror!();
  await expect(pending).rejects.toThrow("No se pudo cargar");
  expect(revoke).toHaveBeenCalledExactlyOnceWith("blob:semta-test");
});
it("no revoca URLs remotas", async () => {
  const { images, revoke } = mockImages();
  const pending = loadImageElement("https://example.test/foto.png");
  images[0].onload!();
  await pending;
  expect(revoke).not.toHaveBeenCalled();
});
it("rechaza errores al serializar el canvas sin dejar pendiente la exportación", async () => {
  const canvas = document.createElement("canvas");
  vi.spyOn(canvas, "getContext").mockReturnValue({
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(canvas, "toBlob").mockImplementation((callback) => {
    queueMicrotask(() => callback(new Blob(["imagen"])));
  });
  vi.spyOn(canvas, "toDataURL").mockImplementation(() => {
    throw new Error("Exportación bloqueada");
  });
  vi.spyOn(document, "createElement").mockReturnValue(canvas);
  await expect(
    cropAndOptimizeImage({} as HTMLImageElement, { x: 0, y: 0, width: 20, height: 20 }),
  ).rejects.toThrow("Exportación bloqueada");
});
