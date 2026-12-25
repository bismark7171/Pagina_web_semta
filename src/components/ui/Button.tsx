import { ControlButton } from "@/components/ui/ControlButton";
import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { MaterialIcon } from "./MaterialIcon";

export type ButtonVariant =
  "primary" | "secondary" | "solid" | "ghost" | "outline" | "accent" | "inverse" | "suave";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick"
> {
  onClick?: React.MouseEventHandler<HTMLElement>;
  variant?: ButtonVariant;
  size?: ButtonSize;
  href?: string;
  /** Solo con href: p. ej. "_blank" para abrir en otra pestaña (agrega rel seguro). */
  target?: React.HTMLAttributeAnchorTarget;
  icono?: string;
  iconRight?: string;
  children?: React.ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  accent: "bg-primary-fixed text-on-primary-fixed hover:bg-primary-fixed-dim",
  inverse: "border border-white/30 bg-transparent text-white hover:bg-white/10",
  primary:
    "bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container shadow-sm",
  solid: "bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container",
  secondary:
    "bg-secondary-container text-on-secondary-container hover:bg-secondary-fixed-dim hover:text-on-secondary-fixed",
  ghost: "bg-transparent text-primary hover:bg-primary/10",
  outline: "border border-outline bg-transparent text-on-surface hover:bg-surface-container",
  // Verde claro: destaca sin confundirse con la opción activa del menú (verde fuerte).
  suave: "bg-primary/15 text-primary-container hover:bg-primary/25 dark:text-primary",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3.5 py-1.5 text-label-sm gap-1.5 rounded-xl",
  md: "px-5 py-2.5 text-label-md gap-2 rounded-xl max-md:min-h-11",
  lg: "px-7 py-3 text-label-lg gap-2.5 rounded-xl max-md:min-h-11",
};

export function Button({
  variant = "primary",
  size = "md",
  href,
  target,
  icono,
  iconRight,
  children,
  className,
  type = "button",
  disabled,
  onClick,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-200 motion-safe:active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none cursor-pointer disabled:opacity-50 disabled:pointer-events-none",
    variantStyles[variant] ?? variantStyles.primary,
    sizeStyles[size] ?? sizeStyles.md,
    className,
  );

  const content = (
    <>
      {icono && <MaterialIcon name={icono} className="text-[1.15em] shrink-0" />}
      {children}
      {iconRight && <MaterialIcon name={iconRight} className="text-[1.15em] shrink-0" />}
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        onClick={onClick}
        target={target}
        rel={target === "_blank" ? "noopener noreferrer" : undefined}
        aria-label={props["aria-label"]}
        title={props.title}
      >
        {content}
      </Link>
    );
  }

  return (
    <ControlButton type={type} disabled={disabled} className={classes} onClick={onClick} {...props}>
      {content}
    </ControlButton>
  );
}

export default Button;
