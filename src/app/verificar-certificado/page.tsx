import type { Metadata } from "next";
import VerificarCertificado from "@/components/verificar/VerificarCertificado";
import SectionHero from "@/components/ui/SectionHero";

export const metadata: Metadata = {
  title: "Verificación de Certificados Oficiales",
  description:
    "Sistema de validación pública de certificados emitidos por SEMTA para cursos, talleres y programas de especialización.",
};

export default function VerificarCertificadoPage() {
  return (
    <div className="min-h-screen bg-background">
      <SectionHero
        migas={[{ etiqueta: "Verificar Certificado" }]}
        ruta="/verificar-certificado"
        icono="verified"
        etiqueta="Certificados SEMTA"
        titulo="Verificación de Certificados Oficiales"
        descripcion="Ingresa el código QR o el número de certificado para validar su autenticidad. Solo los certificados emitidos por SEMTA pueden verificarse aquí."
      />
      <div className="mx-auto w-full max-w-container-semta px-gutter-desktop py-16">
        <VerificarCertificado />
      </div>
    </div>
  );
}
