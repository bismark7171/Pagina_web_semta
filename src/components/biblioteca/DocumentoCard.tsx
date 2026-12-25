"use client";
import { ControlButton } from "@/components/ui/ControlButton";

/**
 * DocumentoCard.tsx
 * Tarjeta de un documento de la Biblioteca Digital.
 * Extraído de src/app/biblioteca/page.tsx y adaptado para ILibro.
 *
 * Muestra: portada (si existe), categoría, año, título, descripción,
 * páginas, etiquetas y botón de acceso al PDF.
 */

import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { Card, CardIcon, CardTitle, CardDescription } from "@/components/ui/Card";
import { ZoomableImage } from "@/components/ui/ZoomableImage";
import { footerContact } from "@/data/footer";
import { esEspanol } from "@/lib/contenidoUrl";
import type { ILibro } from "@/types";

interface Props {
  libro: ILibro;
  destacado?: boolean;
  /** Correo de SEMTA (Configuración web) para solicitar documentos sin PDF. */
  email?: string;
  /** Página propia del documento: la portada y "Más información" llevan ahí. */
  href?: string;
}

const ENLACE_MAS =
  "mt-3 w-fit rounded text-body-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary";

export default function DocumentoCard({
  libro,
  destacado = false,
  email = footerContact.email,
  href,
}: Props) {
  const router = useRouter();
  const [detalleAbierto, setDetalleAbierto] = useState(false);
  const detalleButton = useRef<HTMLButtonElement>(null);
  const cerrarDetalle = () => {
    setDetalleAbierto(false);
    detalleButton.current?.focus();
  };
  const urlFinal = libro.urlPdf || "";
  const tieneUrl = urlFinal.length > 0;
  const portadaFinal = libro.portada || undefined;
  const iconoFinal = libro.icono || "menu_book";
  const etiquetasList = libro.etiquetas || [];

  const accesoDocumento = tieneUrl ? (
    <a
      href={urlFinal}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-primary/10 px-5 py-2.5 text-label-md font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
    >
      <MaterialIcon name="open_in_new" className="text-[1.1em]" />
      Ver documento
    </a>
  ) : (
    <a
      href={`mailto:${email}?subject=${encodeURIComponent(
        "Solicitud de documento: " + libro.titulo,
      )}`}
      className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-primary/10 px-5 py-2.5 text-label-md font-semibold text-primary transition-colors hover:bg-primary hover:text-on-primary"
    >
      <MaterialIcon name="mail" className="text-[1.1em]" />
      Solicitar documento
    </a>
  );

  return (
    <>
      <Card
        hoverable
        className={`min-w-0 self-start overflow-hidden ${destacado ? "border-primary/30" : ""}`}
      >
        {/* Portada — solo si hay imagen de portada */}
        {portadaFinal && (
          <ZoomableImage
            src={portadaFinal}
            alt={`Portada de ${libro.titulo}`}
            onOpen={href ? () => router.push(href) : () => setDetalleAbierto(true)}
            aspectRatioClass="h-52"
            imageClassName="!object-contain p-3"
            sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
          />
        )}

        {/* Cabecera con icono y etiqueta */}
        <div className="flex items-center justify-between gap-2 px-5 pt-4">
          <CardIcon name={iconoFinal} size="sm" />
          <div className="flex flex-wrap gap-1.5">
            {destacado && (
              <span className="rounded-full bg-primary/15 px-3 py-1 text-label-caps uppercase tracking-wider text-primary">
                Destacado
              </span>
            )}
            {/* En un sitio en español solo se avisa si el documento está en otro idioma. */}
            {libro.idioma && !esEspanol(libro.idioma) && (
              <span className="rounded-full bg-surface-container px-3 py-1 text-label-caps uppercase tracking-wider text-on-surface-variant">
                {libro.idioma}
              </span>
            )}
          </div>
        </div>

        {/* Cuerpo */}
        <div className="flex flex-col px-5 pb-5 pt-3">
          {/* Metadata: categoría y año */}
          <p className="line-clamp-1 text-label-caps uppercase tracking-wider text-on-surface-variant">
            {libro.categoria}
            {libro.gestion && libro.gestion !== "—" && ` · ${libro.gestion}`}
            {libro.paginas > 0 && ` · ${libro.paginas} págs.`}
          </p>

          {/* Título */}
          <CardTitle title={libro.titulo}>{libro.titulo}</CardTitle>

          {/* Autor */}
          {libro.autor && (
            <p className="mt-2 line-clamp-1 text-label-md font-semibold text-primary">
              {libro.autor}
            </p>
          )}

          {/* Resumen breve; el contenido íntegro permanece disponible sin salir del catálogo. */}
          <CardDescription>{libro.descripcion}</CardDescription>
          {href ? (
            <Link href={href} className={ENLACE_MAS}>
              Más información
            </Link>
          ) : (
            <ControlButton
              ref={detalleButton}
              type="button"
              aria-haspopup="dialog"
              onClick={() => setDetalleAbierto(true)}
              className={ENLACE_MAS}
            >
              Más información
            </ControlButton>
          )}
          {/* Botón de acceso */}
          {accesoDocumento}
        </div>
      </Card>
      {detalleAbierto &&
        createPortal(
          <Modal open onClose={cerrarDetalle} titulo={libro.titulo} className="max-w-2xl">
            <div className="space-y-3 text-on-surface">
              {portadaFinal && (
                <ZoomableImage
                  src={portadaFinal}
                  alt={`Portada de ${libro.titulo}`}
                  aspectRatioClass="h-64 sm:h-72"
                  imageClassName="!object-contain p-3"
                  className="rounded-2xl"
                  sizes="(min-width:640px) 576px, 90vw"
                  clickToOpen={false}
                  showHoverButton={false}
                />
              )}
              {libro.autor && <p>{libro.autor}</p>}
              <p>
                {libro.categoria}
                {libro.idioma && ` · ${libro.idioma}`}
                {libro.gestion && libro.gestion !== "—" && ` · ${libro.gestion}`}
                {libro.paginas > 0 && ` · ${libro.paginas} págs.`}
              </p>
              <p className="whitespace-pre-line break-words leading-relaxed">{libro.descripcion}</p>
              <div className="flex flex-wrap gap-1.5">
                {etiquetasList
                  .filter((tag) => tag.toLowerCase() !== "destacado")
                  .map((tag) => (
                    <span
                      key={tag}
                      className="max-w-full break-words rounded-lg bg-surface-container px-2 py-1 text-label-caps"
                    >
                      {tag}
                    </span>
                  ))}
              </div>
              <div className="flex flex-col">{accesoDocumento}</div>
            </div>
          </Modal>,
          document.body,
        )}
    </>
  );
}
