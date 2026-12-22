import React from "react";
import { cn } from "@/lib/utils";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  children: React.ReactNode;
}

export function Card({ hoverable = false, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-outline-variant bg-surface-container-lowest transition-[box-shadow,transform,border-color] duration-300 motion-reduce:transition-none",
        hoverable &&
          "group/card hover:border-primary/40 hover:shadow-card-semta motion-safe:hover:-translate-y-1",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;

const TAMANOS = {
  sm: "size-8 text-[20px]",
  md: "size-12 text-[24px]",
  lg: "size-14 text-[28px]",
} as const;

const TONOS = {
  primary:
    "bg-primary/10 text-primary group-hover/card:bg-primary group-hover/card:text-on-primary",
  secondary:
    "bg-secondary/10 text-secondary group-hover/card:bg-secondary group-hover/card:text-on-secondary",
  tertiary:
    "bg-tertiary/10 text-tertiary group-hover/card:bg-tertiary group-hover/card:text-on-tertiary",
} as const;

/** Icono de tarjeta: dentro de un `Card hoverable` se llena de color y gira al pasar el mouse. */
export function CardIcon({
  name,
  size = "md",
  tono = "primary",
  className,
}: {
  name: string;
  size?: keyof typeof TAMANOS;
  tono?: keyof typeof TONOS;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-2xl transition duration-300 motion-reduce:transition-none motion-safe:group-hover/card:rotate-3 motion-safe:group-hover/card:scale-110",
        TAMANOS[size],
        TONOS[tono],
        className,
      )}
    >
      <MaterialIcon name={name} />
    </span>
  );
}

/** Tipografía compacta compartida por los catálogos de proyectos y biblioteca. */
export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "mt-2 line-clamp-3 min-h-[4.5rem] break-words font-display text-lg font-semibold leading-6 text-on-surface",
        className,
      )}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        "mt-2 line-clamp-2 min-h-[2.5rem] break-words text-body-sm leading-5 text-on-surface-variant",
        className,
      )}
      {...props}
    />
  );
}
