"use client";
import { IconButton } from "./IconButton";
import React from "react";
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react";

import { cn } from "@/lib/utils";
export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  titulo?: string;
  className?: string;
  children: React.ReactNode;
}
export function Modal({ open, onClose, title, titulo, className, children }: ModalProps) {
  const modalTitle = title || titulo;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      className="fixed inset-0 z-50"
      aria-label={modalTitle ? undefined : "Información"}
    >
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" aria-hidden="true" />
      <div className="fixed inset-0 flex items-center justify-center overflow-y-auto p-4 sm:p-6">
        <DialogPanel
          className={cn(
            "relative w-full max-h-[90vh] overflow-y-auto rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 sm:p-8 shadow-2xl",
            className ?? "max-w-3xl",
          )}
        >
          <div className="mb-6 flex items-start justify-between gap-3 border-b border-outline-variant pb-4">
            {modalTitle && (
              <DialogTitle className="min-w-0 break-words font-headline-md text-on-surface max-sm:!text-lg max-sm:!leading-snug">
                {modalTitle}
              </DialogTitle>
            )}
            <IconButton
              icon="close"
              onClick={onClose}
              aria-label="Cerrar modal"
              className="ml-auto shrink-0"
            />
          </div>
          {children}
        </DialogPanel>
      </div>
    </Dialog>
  );
}
export default Modal;
