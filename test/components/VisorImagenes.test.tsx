/**
 * test/components/VisorImagenes.test.tsx
 * Visor de imágenes del sitio (ZoomableImage + ImageViewerProvider + Lightbox):
 * abrir una galería, pasar de foto con botones y teclado, y cerrar.
 */

import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ImageViewerProvider } from "@/components/ui/ImageViewerContext";
import { ZoomableImage } from "@/components/ui/ZoomableImage";

const galeria = [
  { imagen: "https://ejemplo.test/1.jpg", alt: "Patio bioclimático" },
  { imagen: "https://ejemplo.test/2.jpg", alt: "Huerto orgánico" },
  { imagen: "https://ejemplo.test/3.jpg", alt: "Sala de reuniones" },
];

function Galeria() {
  return (
    <ImageViewerProvider>
      {galeria.map((foto, i) => (
        <ZoomableImage
          key={foto.imagen}
          src={foto.imagen}
          alt={foto.alt}
          gallery={galeria}
          galleryIndex={i}
        />
      ))}
    </ImageViewerProvider>
  );
}

const ampliar = (alt: string) =>
  fireEvent.click(screen.getByRole("button", { name: `Ver imagen ampliada: ${alt}` }));

describe("Visor de imágenes en galería", () => {
  it("abre en la foto tocada y muestra la posición", () => {
    render(<Galeria />);
    ampliar("Huerto orgánico");
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
  });

  it("avanza y retrocede con los botones, dando la vuelta al final", () => {
    render(<Galeria />);
    ampliar("Sala de reuniones");
    fireEvent.click(screen.getByLabelText("Foto siguiente"));
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("Foto anterior"));
    expect(screen.getByText("3 / 3")).toBeInTheDocument();
  });

  it("se maneja con las flechas del teclado y se cierra con Escape", () => {
    render(<Galeria />);
    ampliar("Patio bioclimático");
    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("2 / 3")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByText("1 / 3")).not.toBeInTheDocument();
  });

  it("también se cierra con el botón de cerrar", () => {
    render(<Galeria />);
    ampliar("Patio bioclimático");
    fireEvent.click(screen.getByLabelText("Cerrar visor de imagen"));
    expect(screen.queryByText("1 / 3")).not.toBeInTheDocument();
  });
});
