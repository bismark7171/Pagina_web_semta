"use client";

import { useId, useRef, useState } from "react";
import { subscribeToNewsletter } from "@/app/actions/newsletterActions";
import { TextInput } from "@/components/ui/FormFields";
import { Button } from "@/components/ui/Button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export default function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const emailId = useId();
  const submittingRef = useRef(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    const form = e.currentTarget;
    setStatus("loading");
    setMessage("");
    try {
      const result = await subscribeToNewsletter(new FormData(form));
      if (result.success) {
        setStatus("success");
        setMessage("¡Gracias por suscribirte!");
        form.reset();
      } else {
        setStatus("error");
        setMessage(result.error || "Error al suscribirse");
      }
    } catch {
      setStatus("error");
      setMessage("No se pudo completar la suscripción. Inténtalo de nuevo.");
    } finally {
      submittingRef.current = false;
    }
  };

  return (
    <div className="grid items-center gap-x-10 gap-y-4 lg:grid-cols-2">
      <div>
        <h4 className="font-headline-sm text-label-caps uppercase tracking-wider text-primary-fixed">
          Boletín
        </h4>
        <p className="mt-4 text-body-sm text-white/80">
          Suscríbete para recibir noticias, cursos y nuevas publicaciones.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor={emailId} className="sr-only">
            Correo electrónico para el boletín
          </label>
          <TextInput
            tone="inverse"
            id={emailId}
            type="email"
            name="email"
            placeholder="Tu correo electrónico"
            required
            disabled={status === "loading" || status === "success"}
          />
        </div>

        <Button
          variant="accent"
          type="submit"
          disabled={status === "loading" || status === "success"}
        >
          {status === "loading" ? (
            <MaterialIcon name="hourglass_empty" className="animate-spin text-[18px]" />
          ) : status === "success" ? (
            <MaterialIcon name="check" className="text-[18px]" />
          ) : (
            <MaterialIcon name="send" className="text-[18px]" />
          )}
          <span>
            {status === "loading"
              ? "Procesando..."
              : status === "success"
                ? "Suscrito"
                : "Suscribirse"}
          </span>
        </Button>
      </form>

      {message && (
        <p
          role={status === "error" ? "alert" : "status"}
          className={`mt-2 text-body-xs ${status === "error" ? "text-error" : "text-primary-fixed"}`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
