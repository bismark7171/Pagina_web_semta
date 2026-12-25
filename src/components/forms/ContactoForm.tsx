"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { TextInput, SelectField, TextArea } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { enviarMensajeContacto } from "@/app/actions/contactActions";
import { useTrampaBots } from "@/hooks/useTrampaBots";
import { CampoTrampa } from "./CampoTrampa";

export default function ContactoForm({
  asuntoInicial = "Consulta general",
  titulo = "Escríbenos",
  submitText = "Enviar mensaje",
  successText = "Mensaje enviado. Te responderemos a la brevedad.",
}: {
  asuntoInicial?: string;
  titulo?: string;
  submitText?: string;
  successText?: string;
}) {
  const [sent, setSent] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const submittingRef = useRef(false);
  const trampa = useTrampaBots();
  const [form, setForm] = useState({
    nombre: "",
    email: "",
    telefono: "",
    asunto: asuntoInicial,
    mensaje: "",
  });

  const set =
    (campo: keyof typeof form) =>
    (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [campo]: ev.target.value }));

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsPending(true);
    try {
      const result = await enviarMensajeContacto({ ...form, ...trampa.datos() });
      if (result.success) {
        toast.success("Mensaje enviado", { description: "Te responderemos a la brevedad." });
        setSent(true);
        setForm({ nombre: "", email: "", telefono: "", asunto: asuntoInicial, mensaje: "" });
      } else {
        toast.error("Error", {
          description: result.error || "Ocurrió un error al enviar el mensaje.",
        });
      }
    } catch {
      toast.error("Error", {
        description: "No se pudo enviar el mensaje. Tus datos se conservan para reintentarlo.",
      });
    } finally {
      submittingRef.current = false;
      setIsPending(false);
    }
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-primary/30 bg-primary/5 px-8 py-16 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-primary text-on-primary">
          <MaterialIcon name="check" className="text-[32px]" />
        </span>
        <h3 className="mt-5 font-headline-md text-on-surface">¡Gracias!</h3>
        <p className="mt-2 max-w-sm text-body-md text-on-surface-variant">{successText}</p>
        <Button type="button" onClick={() => setSent(false)} variant="outline" className="mt-6">
          Enviar otro mensaje
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="relative space-y-4">
      <h3 className="font-headline-md text-on-surface">{titulo}</h3>
      <CampoTrampa {...trampa.campo} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="cf-nombre"
            className="mb-1.5 block text-label-md font-semibold text-on-surface"
          >
            Nombre completo *
          </label>
          <TextInput
            id="cf-nombre"
            required
            value={form.nombre}
            onChange={set("nombre")}
            placeholder="María Condori"
            disabled={isPending}
          />
        </div>
        <div>
          <label
            htmlFor="cf-email"
            className="mb-1.5 block text-label-md font-semibold text-on-surface"
          >
            Correo electrónico *
          </label>
          <TextInput
            id="cf-email"
            type="email"
            required
            value={form.email}
            onChange={set("email")}
            placeholder="maria@correo.com"
            disabled={isPending}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="cf-telefono"
            className="mb-1.5 block text-label-md font-semibold text-on-surface"
          >
            Teléfono
          </label>
          <TextInput
            id="cf-telefono"
            type="tel"
            value={form.telefono}
            onChange={set("telefono")}
            placeholder="+591 7 000 0000"
            disabled={isPending}
          />
        </div>
        <div>
          <label
            htmlFor="cf-asunto"
            className="mb-1.5 block text-label-md font-semibold text-on-surface"
          >
            Asunto
          </label>
          <SelectField
            id="cf-asunto"
            value={form.asunto}
            onChange={set("asunto")}
            disabled={isPending}
          >
            <option>Consulta general</option>
            <option>Alianzas y cooperación</option>
            <option>Reserva de espacios</option>
            <option>Pasantías 340h</option>
            <option>Voluntariado</option>
            <option>Prensa</option>
          </SelectField>
        </div>
      </div>

      <div>
        <label
          htmlFor="cf-mensaje"
          className="mb-1.5 block text-label-md font-semibold text-on-surface"
        >
          Mensaje *
        </label>
        <TextArea
          id="cf-mensaje"
          required
          rows={5}
          value={form.mensaje}
          onChange={set("mensaje")}
          placeholder="Cuéntanos en qué podemos ayudarte…"
          disabled={isPending}
        />
      </div>

      <Button type="submit" iconRight="send" className="w-full sm:w-auto" disabled={isPending}>
        {isPending ? "Enviando..." : submitText}
      </Button>
    </form>
  );
}
