"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { AppIcon } from "./AppIcon";
import { cn } from "@/lib/utils";
/** Detalles secundarios accesibles; un enlace a su ancla abre el contenido. */
export function DisclosureSection({
  id,
  title,
  children,
  className,
}: {
  id: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === "#" + id && ref.current) ref.current.open = true;
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [id]);
  return (
    <details
      id={id}
      ref={ref}
      className={cn(
        "group scroll-mt-24 rounded-2xl border border-outline-variant bg-surface-container-lowest text-on-surface",
        className,
      )}
    >
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl p-5 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
        {title}
        <AppIcon
          name="expand_more"
          className="shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="min-w-0 border-t border-outline-variant p-5 sm:p-6">{children}</div>
    </details>
  );
}
