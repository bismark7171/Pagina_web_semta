"use client";

/**
 * AyudaRapida.tsx
 * Chat de ayuda del sitio, al estilo de una conversación de WhatsApp y 100% local:
 * no usa inteligencia artificial ni servicios externos. Entiende saludos, busca la duda
 * escrita entre respuestas fijas y lleva a la página que la resuelve. Si no encuentra
 * nada, ofrece enviar la consulta a SEMTA (se guarda en los mensajes de Contáctanos y la
 * responde una persona) o escribir por WhatsApp.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ControlButton } from "@/components/ui/ControlButton";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { TextArea, TextInput } from "@/components/ui/FormFields";
import { enviarMensajeContacto } from "@/app/actions/contactActions";
import { useTrampaBots } from "@/hooks/useTrampaBots";
import { CampoTrampa } from "@/components/forms/CampoTrampa";
import { buscarAyuda, charlaAyuda, type RespuestaAyuda } from "@/data/ayudaRapida";
import { cn } from "@/lib/utils";

const MENSAJE_WHATSAPP = encodeURIComponent("Hola SEMTA, quisiera hacer una consulta.");
const BIENVENIDA =
  "¡Hola! Le damos la bienvenida a la ayuda de SEMTA. ¿En qué le podemos ayudar? Elija una consulta o escríbala con sus propias palabras.";
const INVITACION_VISTA = "semta.ayuda.invitacion";
const MENU = "Estas son las consultas más frecuentes. Elija la que necesite:";

/** Lo que dice la ayuda: texto, y si corresponde, un enlace, opciones o el botón de consulta. */
interface Respuesta {
  texto: string;
  enlace?: { texto: string; href: string };
  opciones?: RespuestaAyuda[];
  tituloOpciones?: string;
  consulta?: boolean;
  confirmacion?: boolean;
}

type Mensaje = { id: number } & ({ de: "persona"; texto: string } | ({ de: "ayuda" } & Respuesta));

const BURBUJA_AYUDA =
  "max-w-[92%] rounded-2xl rounded-tl-sm bg-surface-container px-4 py-3 text-body-md leading-relaxed";

export default function AyudaRapida({
  respuestas,
  numero,
  email,
  retrasoMs = 700,
  invitacionMs = 4000,
}: {
  respuestas: RespuestaAyuda[];
  /** WhatsApp de Configuración web (solo dígitos); vacío si no hay uno válido. */
  numero: string;
  email: string;
  /** Pausa de "escribiendo…" antes de cada respuesta, como en un chat real. */
  retrasoMs?: number;
  /** Espera antes de mostrar, una sola vez por visita, la invitación a usar la ayuda. */
  invitacionMs?: number;
}) {
  const destacadas = respuestas.filter((r) => r.destacada);
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [texto, setTexto] = useState("");
  const [escribiendo, setEscribiendo] = useState(false);
  const [consultando, setConsultando] = useState(false);
  const [invitacion, setInvitacion] = useState(false);
  const ruta = usePathname();
  const boton = useRef<HTMLButtonElement>(null);
  const caja = useRef<HTMLInputElement>(null);
  const lista = useRef<HTMLDivElement>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined);
  const contador = useRef(0);

  const nuevoId = () => ++contador.current;

  const saludar = useCallback(
    () =>
      setMensajes([
        {
          id: nuevoId(),

          de: "ayuda",
          texto: BIENVENIDA,
          opciones: destacadas,
        },
      ]),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- las respuestas no cambian mientras la página está abierta
    [],
  );

  const abrir = () => {
    setAbierto(true);
    setInvitacion(false);
    if (mensajes.length === 0) saludar();
  };

  const cerrar = () => {
    setAbierto(false);
    setConsultando(false);
    boton.current?.focus();
  };

  const reiniciar = () => {
    clearTimeout(temporizador.current);
    setEscribiendo(false);
    saludar();
  };

  useEffect(() => () => clearTimeout(temporizador.current), []);

  // Invitación discreta: una vez por visita, se va sola. No en Reservas, que ya tiene su chat.
  useEffect(() => {
    if (ruta?.startsWith("/reservas")) return;
    try {
      if (sessionStorage.getItem(INVITACION_VISTA)) return;
    } catch {
      return;
    }
    let ocultar: ReturnType<typeof setTimeout> | undefined;
    const mostrar = setTimeout(() => {
      try {
        sessionStorage.setItem(INVITACION_VISTA, "1");
      } catch {
        // Sin almacenamiento solo se repetiría en la próxima página.
      }
      setInvitacion(true);
      ocultar = setTimeout(() => setInvitacion(false), 10000);
    }, invitacionMs);
    return () => {
      clearTimeout(mostrar);
      clearTimeout(ocultar);
    };
  }, [ruta, invitacionMs]);

  useEffect(() => {
    if (!abierto) return;
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === "Escape") cerrar();
    };
    document.addEventListener("keydown", alTeclado);
    return () => document.removeEventListener("keydown", alTeclado);
  }, [abierto]);

  useEffect(() => {
    if (abierto && !consultando) caja.current?.focus();
  }, [abierto, consultando, escribiendo]);

  // Scroll al recibir una nueva respuesta del bot: muestra el inicio de la respuesta.
  // Mientras "escribe" o el último mensaje es del usuario: baja al final (igual que WhatsApp).
  useLayoutEffect(() => {
    const contenedor = lista.current;
    if (!contenedor || consultando) return;
    const ultimo = mensajes[mensajes.length - 1];

    if (escribiendo || ultimo?.de === "persona") {
      // Bajar al final para ver el "escribiendo…" o el mensaje enviado
      contenedor.scrollTo?.({ top: contenedor.scrollHeight, behavior: "smooth" });
      return;
    }

    // Respuesta del bot: scrollear al INICIO de la última burbuja del bot
    const burbujas = contenedor.querySelectorAll<HTMLElement>("[data-burbuja-bot]");
    const ultimaBurbuja = burbujas[burbujas.length - 1];
    if (ultimaBurbuja) {
      contenedor.scrollTo?.({
        top: ultimaBurbuja.offsetTop - 8,
        behavior: "smooth",
      });
    }
  }, [mensajes, escribiendo, consultando]);

  /** Muestra lo que escribió la persona y, tras "escribiendo…", la respuesta. */
  const conversar = (pregunta: string, respuesta: Respuesta) => {
    setMensajes((m) => [...m, { id: nuevoId(), de: "persona", texto: pregunta }]);
    setEscribiendo(true);
    clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => {
      setEscribiendo(false);
      setMensajes((m) => [...m, { id: nuevoId(), de: "ayuda", ...respuesta }]);
    }, retrasoMs);
  };

  const responderCon = (r: RespuestaAyuda, otras: RespuestaAyuda[] = []): Respuesta => ({
    texto: r.respuesta,
    enlace: r.enlace,
    opciones: otras.length > 0 ? otras : undefined,
    tituloOpciones: "También puede servirle:",
  });

  const elegir = (r: RespuestaAyuda) => {
    if (!escribiendo) conversar(r.pregunta, responderCon(r));
  };

  const verMenu = () => {
    if (!escribiendo) conversar("Ver otras consultas", { texto: MENU, opciones: destacadas });
  };

  const preguntar = (e: React.FormEvent) => {
    e.preventDefault();
    const duda = texto.trim();
    if (!duda || escribiendo) return;
    setTexto("");
    // Pedir una persona va primero; luego la consulta real; si no, la cortesía.
    const charla = charlaAyuda(duda);
    const [mejor, ...resto] = charla?.tipo === "persona" ? [] : buscarAyuda(duda, respuestas);
    if (mejor) return conversar(duda, responderCon(mejor, resto.slice(0, 2)));
    if (charla)
      return conversar(duda, {
        texto: charla.texto,
        consulta: charla.tipo === "persona",
        opciones: charla.tipo === "despedida" || charla.tipo === "persona" ? undefined : destacadas,
      });
    conversar(duda, {
      texto:
        "Disculpe, no encontramos una respuesta para su consulta. Pruebe con otras palabras, elija una de las consultas frecuentes o envíenos su pregunta y una persona de SEMTA le responderá.",
      consulta: true,
      opciones: destacadas,
      tituloOpciones: "Consultas frecuentes:",
    });
  };

  const contactoHumano = numero
    ? { href: `https://wa.me/${numero}?text=${MENSAJE_WHATSAPP}`, texto: "WhatsApp", icono: "chat" }
    : email
      ? { href: `mailto:${email}`, texto: "Correo", icono: "mail" }
      : null;

  const ultimaRespuesta = mensajes.reduce((id, m) => (m.de === "ayuda" ? m.id : id), -1);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end sm:bottom-6 sm:right-6">
      {abierto && (
        <div
          id="ayuda-rapida"
          role="dialog"
          aria-label="Ayuda SEMTA"
          className="ayuda-entrada mb-3 flex h-[min(36rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest text-on-surface shadow-2xl"
        >
          <div className="flex items-center gap-3 border-b border-outline-variant bg-primary/5 px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
              <MaterialIcon name="support_agent" className="text-[20px]" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-title-sm font-bold leading-tight">Ayuda SEMTA</p>
              <p className="text-label-sm text-on-surface-variant">
                {escribiendo ? "Escribiendo…" : "Respuestas al instante"}
              </p>
            </div>
            {mensajes.length > 1 && !consultando && (
              <ControlButton
                type="button"
                onClick={reiniciar}
                aria-label="Empezar de nuevo"
                title="Empezar de nuevo"
                className="grid size-9 place-items-center rounded-full text-on-surface-variant hover:bg-surface-container"
              >
                <MaterialIcon name="restart_alt" className="text-[20px]" />
              </ControlButton>
            )}
            <ControlButton
              type="button"
              onClick={cerrar}
              aria-label="Cerrar ayuda"
              className="grid size-9 place-items-center rounded-full text-on-surface-variant hover:bg-surface-container"
            >
              <MaterialIcon name="close" className="text-[20px]" />
            </ControlButton>
          </div>

          {consultando ? (
            <FormularioConsulta
              onVolver={() => setConsultando(false)}
              onEnviado={() => {
                setConsultando(false);
                setMensajes((m) => [
                  ...m,
                  {
                    id: nuevoId(),
                    de: "ayuda",
                    confirmacion: true,
                    texto:
                      "Su consulta fue enviada correctamente. El equipo de SEMTA le responderá a su correo electrónico a la brevedad.",
                  },
                ]);
              }}
            />
          ) : (
            <>
              <div
                ref={lista}
                className="relative flex-1 space-y-3 overflow-y-auto px-4 py-4"
                aria-live="polite"
              >
                {mensajes.map((m) =>
                  m.de === "persona" ? (
                    <div
                      key={m.id}
                      className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-body-md text-on-primary"
                    >
                      {m.texto}
                    </div>
                  ) : (
                    <MensajeAyuda
                      key={m.id}
                      m={m}
                      ultima={m.id === ultimaRespuesta && !escribiendo}
                      onElegir={elegir}
                      onConsulta={() => setConsultando(true)}
                      onMenu={verMenu}
                      onEnlace={cerrar}
                    />
                  ),
                )}
                {escribiendo && (
                  <div
                    role="status"
                    aria-label="La ayuda está escribiendo"
                    className={cn(BURBUJA_AYUDA, "flex w-fit gap-1 py-4")}
                  >
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        style={{ animationDelay: `${d}ms` }}
                        className="size-2 rounded-full bg-on-surface-variant/60 motion-safe:animate-bounce"
                      />
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={preguntar}
                className="flex items-center gap-2 border-t border-outline-variant px-3 py-3"
              >
                <TextInput
                  ref={caja}
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  placeholder="Escriba su consulta…"
                  aria-label="Escriba su consulta"
                  maxLength={200}
                  autoComplete="off"
                  className="min-w-0 flex-1"
                />
                <ControlButton
                  type="submit"
                  disabled={!texto.trim() || escribiendo}
                  aria-label="Preguntar"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-on-primary hover:bg-primary/90"
                >
                  <MaterialIcon name="send" className="text-[20px]" />
                </ControlButton>
              </form>

              <div className="border-t border-outline-variant px-4 py-2.5 text-body-sm">
                <span className="text-on-surface-variant">¿Prefiere hablar con una persona?</span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  <ControlButton
                    type="button"
                    onClick={() => setConsultando(true)}
                    className="inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-full border border-primary/40 px-3 font-semibold text-primary hover:bg-primary/10"
                  >
                    <MaterialIcon name="mail" className="text-[16px]" />
                    Escribir a SEMTA
                  </ControlButton>
                  {contactoHumano && (
                    <a
                      href={contactoHumano.href}
                      target={numero ? "_blank" : undefined}
                      rel={numero ? "noopener noreferrer" : undefined}
                      className="inline-flex min-h-9 items-center gap-1 whitespace-nowrap rounded-full border border-primary/40 px-3 font-semibold text-primary hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <MaterialIcon name={contactoHumano.icono} className="text-[16px]" />
                      {contactoHumano.texto}
                    </a>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {invitacion && !abierto && (
        <div className="ayuda-entrada mb-3 flex max-w-[16rem] items-start gap-1 rounded-2xl rounded-br-sm border border-outline-variant bg-surface-container-lowest py-2 pl-4 pr-1 text-on-surface shadow-xl">
          <button
            type="button"
            onClick={abrir}
            className="py-1 text-left text-body-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="block font-semibold">¿Tiene alguna duda?</span>
            <span className="text-on-surface-variant">Le ayudamos al instante.</span>
          </button>
          <ControlButton
            type="button"
            onClick={() => setInvitacion(false)}
            aria-label="Cerrar invitación"
            className="grid size-8 shrink-0 place-items-center rounded-full text-on-surface-variant hover:bg-surface-container"
          >
            <MaterialIcon name="close" className="text-[18px]" />
          </ControlButton>
        </div>
      )}

      <ControlButton
        ref={boton}
        type="button"
        onClick={() => (abierto ? cerrar() : abrir())}
        aria-expanded={abierto}
        aria-controls="ayuda-rapida"
        aria-label={abierto ? "Ocultar ayuda" : "Abrir ayuda"}
        className="flex h-14 items-center gap-2 rounded-full bg-primary px-5 text-on-primary shadow-xl transition-transform hover:scale-105 max-sm:w-14 max-sm:justify-center max-sm:px-0"
      >
        <MaterialIcon name={abierto ? "close" : "help"} className="text-[26px]" />
        <span className="text-label-lg font-semibold max-sm:sr-only">Ayuda</span>
      </ControlButton>
    </div>
  );
}

const BOTON_PRINCIPAL =
  "flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-label-lg font-semibold text-on-primary hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

/** Una respuesta de la ayuda: su burbuja y, debajo, las opciones para seguir. */
function MensajeAyuda({
  m,
  ultima,
  onElegir,
  onConsulta,
  onMenu,
  onEnlace,
}: {
  m: Respuesta;
  ultima: boolean;
  onElegir: (r: RespuestaAyuda) => void;
  onConsulta: () => void;
  onMenu: () => void;
  onEnlace: () => void;
}) {
  return (
    <div data-burbuja-bot className="space-y-2">
      <div className={cn(BURBUJA_AYUDA, m.confirmacion ? "flex gap-2" : "space-y-3")}>
        {m.confirmacion && (
          <MaterialIcon name="check_circle" className="mt-0.5 shrink-0 text-primary" />
        )}
        <p>{m.texto}</p>
        {m.enlace && (
          <Link href={m.enlace.href} onClick={onEnlace} className={BOTON_PRINCIPAL}>
            {m.enlace.texto}
            <MaterialIcon name="arrow_forward" className="text-[18px]" />
          </Link>
        )}
        {m.consulta && (
          <ControlButton type="button" onClick={onConsulta} className={BOTON_PRINCIPAL}>
            <MaterialIcon name="send" className="text-[18px]" />
            Enviar mi consulta
          </ControlButton>
        )}
      </div>
      {/* Las opciones solo en la última respuesta: el menú avanza con la conversación. */}
      {ultima && m.opciones && m.opciones.length > 0 && (
        <>
          {m.tituloOpciones && (
            <p className="text-body-sm text-on-surface-variant">{m.tituloOpciones}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {m.opciones.map((r) => (
              <Opcion key={r.id} r={r} onClick={() => onElegir(r)} />
            ))}
          </div>
        </>
      )}
      {ultima && m.enlace && (
        <ControlButton
          type="button"
          onClick={onMenu}
          className="inline-flex items-center gap-1 rounded-full text-body-sm font-semibold text-primary hover:underline"
        >
          <MaterialIcon name="help" className="text-[18px]" />
          Ver otras consultas
        </ControlButton>
      )}
    </div>
  );
}

function Opcion({ r, onClick }: { r: RespuestaAyuda; onClick: () => void }) {
  return (
    <ControlButton
      type="button"
      onClick={onClick}
      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-primary/40 bg-surface-container-lowest px-3 py-1.5 text-left text-body-sm font-medium text-primary hover:bg-primary/10"
    >
      <MaterialIcon name={r.icono} className="shrink-0 text-[16px]" />
      {r.pregunta}
    </ControlButton>
  );
}

/** Consulta para una persona de SEMTA: se guarda en los mensajes de Contáctanos. */
function FormularioConsulta({
  onVolver,
  onEnviado,
}: {
  onVolver: () => void;
  onEnviado: () => void;
}) {
  const [datos, setDatos] = useState({ nombre: "", email: "", mensaje: "" });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const primero = useRef<HTMLInputElement>(null);
  useEffect(() => primero.current?.focus(), []);
  const trampa = useTrampaBots();

  const cambiar =
    (campo: keyof typeof datos) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setDatos((d) => ({ ...d, [campo]: e.target.value }));

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;
    setEnviando(true);
    setError(null);
    try {
      const r = await enviarMensajeContacto({
        ...datos,
        telefono: "",
        asunto: "Consulta desde la Ayuda del sitio web",
        ...trampa.datos(),
      });
      if (r.success) onEnviado();
      else setError(r.error ?? "No se pudo enviar. Intente de nuevo.");
    } catch {
      setError("No se pudo enviar. Revise su internet e intente de nuevo; sus datos se conservan.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form
      onSubmit={enviar}
      className="relative flex flex-1 flex-col gap-3 overflow-y-auto px-4 py-4"
    >
      <CampoTrampa {...trampa.campo} />
      <p className="text-body-md">
        Escriba su consulta y una persona del equipo de SEMTA le responderá a su correo electrónico.
      </p>
      <label className="text-label-md font-semibold">
        Su nombre
        <TextInput
          ref={primero}
          required
          maxLength={150}
          autoComplete="name"
          value={datos.nombre}
          onChange={cambiar("nombre")}
          className="mt-1"
        />
      </label>
      <label className="text-label-md font-semibold">
        Su correo electrónico
        <TextInput
          required
          type="email"
          maxLength={254}
          autoComplete="email"
          value={datos.email}
          onChange={cambiar("email")}
          className="mt-1"
        />
      </label>
      <label className="text-label-md font-semibold">
        Su consulta
        <TextArea
          required
          rows={4}
          maxLength={2000}
          value={datos.mensaje}
          onChange={cambiar("mensaje")}
          className="mt-1"
        />
      </label>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-error-container/20 px-3 py-2 text-body-sm text-error"
        >
          {error}
        </p>
      )}
      <div className="mt-auto flex gap-2">
        <ControlButton
          type="button"
          onClick={onVolver}
          className="min-h-11 flex-1 rounded-full border border-outline-variant text-label-lg font-semibold hover:bg-surface-container"
        >
          Volver
        </ControlButton>
        <ControlButton
          type="submit"
          disabled={enviando}
          className="min-h-11 flex-[2] rounded-full bg-primary text-label-lg font-semibold text-on-primary hover:bg-primary/90"
        >
          {enviando ? "Enviando…" : "Enviar consulta"}
        </ControlButton>
      </div>
    </form>
  );
}
