import React from "react";
import { cn } from "@/lib/utils";
export const fieldStyles =
  "w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-body-md text-on-surface placeholder:text-on-surface-variant/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50";
const inverseStyles =
  "w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-body-md text-white placeholder:text-white/60 focus:border-primary-fixed focus:outline-none focus:ring-2 focus:ring-primary-fixed/30 disabled:opacity-50";
type Tone = { tone?: "default" | "inverse" };
export const TextInput = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & Tone
>(function TextInput({ className, tone = "default", ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(tone === "inverse" ? inverseStyles : fieldStyles, className)}
      {...props}
    />
  );
});
export function SelectField({
  className,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  // "lista-semta" (globals.css): lista con diseño propio que se abre siempre hacia abajo.
  return <select className={cn(fieldStyles, "lista-semta cursor-pointer", className)} {...props} />;
}
export function TextArea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldStyles, className)} {...props} />;
}
