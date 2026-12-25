import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import SubirComprobanteForm from "@/components/reservas/SubirComprobanteForm";

export const metadata: Metadata = {
  title: "Subir comprobante de pago · Casa SEMTA",
  description: "Sube tu comprobante de pago para confirmar tu reserva en Casa SEMTA.",
};

interface Props {
  params: Promise<{ id: string }>;
}

export default async function PagarReservaPage({ params }: Props) {
  const { id } = await params;
  return (
    <>
      <PageHero
        crumbs={[
          { label: "Inicio", href: "/" },
          { label: "Reservas", href: "/reservas" },
          { label: "Subir comprobante", href: `/reservas/pagar/${id}` },
        ]}
        badge={{ icono: "payments", text: "Pago de reserva" }}
        titulo={
          <>
            Sube tu <span className="text-primary-fixed">comprobante</span>
          </>
        }
        descripcion="Escanea el QR, realiza el pago y sube la foto de tu comprobante. El equipo de SEMTA lo verificará y confirmará tu reserva."
      />
      <section className="bg-background py-8 sm:py-12">
        <div className="mx-auto max-w-2xl px-gutter-mobile sm:px-gutter-desktop">
          <SubirComprobanteForm reservaId={id} />
        </div>
      </section>
    </>
  );
}
