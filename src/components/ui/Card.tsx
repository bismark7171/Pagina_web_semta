import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  children: React.ReactNode;
}

export function Card({ hoverable = false, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-outline-variant bg-surface-container-lowest transition-[box-shadow,transform,border-color] duration-300 motion-reduce:transition-none",
        hoverable && "motion-safe:hover:-translate-y-1 hover:shadow-card-semta",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;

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
