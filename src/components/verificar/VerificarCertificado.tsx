"use client";
import { TextInput } from "@/components/ui/FormFields";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

// Mismo destino público que certificate_pdf_builder.dart imprime en los QR.
// main.dart acepta /verificar?codigo=... sin sesión ni auth guard.
const VERIFICADOR_SEMTA = "https://semta-f5c29.web.app/verificar";

export default function VerificarCertificado() {
  const [codigo, setCodigo] = useState("");

  return (
    <div className="mx-auto max-w-2xl">
      <form
        action={VERIFICADOR_SEMTA}
        method="get"
        className="rounded-3xl border border-outline-variant bg-surface-container-lowest p-6 shadow-card-semta sm:p-8"
      >
        <label
          htmlFor="vc-codigo"
          className="mb-1.5 block text-label-md font-semibold text-on-surface"
        >
          Código del certificado
        </label>
        <p className="mb-4 text-body-sm text-on-surface-variant">
          Ingresa el código de tu certificado. Consultarás su registro en SEMTA, el sistema central.
          No necesitas iniciar sesión.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <TextInput
            id="vc-codigo"
            name="codigo"
            required
            value={codigo}
            onChange={(event) => setCodigo(event.target.value.trim().toUpperCase())}
            placeholder="Código de verificación"
            className="min-w-0 flex-1"
          />
          <Button type="submit" icono="verified_user" className="shrink-0" disabled={!codigo}>
            Verificar
          </Button>
        </div>
      </form>
      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-outline-variant p-5">
        <MaterialIcon name="verified_user" className="text-[26px] text-primary" />
        <p className="text-body-sm text-on-surface-variant">
          El resultado y los datos del certificado se muestran en el{" "}
          <a
            href={VERIFICADOR_SEMTA}
            className="font-semibold text-primary underline underline-offset-2"
          >
            verificador oficial de SEMTA
          </a>
          .
        </p>
      </div>
    </div>
  );
}
