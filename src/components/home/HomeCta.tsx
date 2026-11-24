import React from "react";
import { Button } from "@/components/ui/Button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export default function HomeCta() {
  return (
    <section className="bg-background px-gutter-mobile py-14 sm:px-gutter-desktop sm:py-20">
      <div className="relative mx-auto max-w-container-semta overflow-hidden rounded-3xl bg-gradient-to-br from-bosque to-primary-container px-5 py-12 text-white sm:px-10 sm:py-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_50%)] pointer-events-none" />
        <div className="relative mx-auto w-full max-w-container-semta text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-label-caps uppercase tracking-wider text-primary-fixed">
            <MaterialIcon name="handshake" className="text-[16px]" />
            Alianzas con Propósito
          </span>

          <h2 className="mx-auto mt-6 max-w-3xl font-headline-xl text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight">
            Sumemos esfuerzos por las comunidades
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-body-lg text-white/80 leading-relaxed">
            Conecta tu iniciativa con el trabajo de SEMTA por el agua, la producción sostenible y la
            soberanía alimentaria en el Altiplano y los Valles de Bolivia.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button href="/contacto" variant="accent" size="lg" icono="mail" className="shadow-lg">
              Iniciar una conversación
            </Button>

            <Button href="/proyectos" variant="inverse" size="lg" icono="visibility">
              Conocer nuestros proyectos
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
