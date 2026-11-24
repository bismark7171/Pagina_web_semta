"use client";
import React, { forwardRef } from "react";
import { cn } from "@/lib/utils";
/** Base para controles especializados: conserva su diseño y semántica nativa. */
export const ControlButton = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(function ControlButton({ className, ...props }, ref) {
  return (
    <button
      ref={ref}
      className={cn(
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
});
