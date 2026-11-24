"use client";
import React, { useRef } from "react";
import { AppIcon } from "./AppIcon";
import { IconButton } from "./IconButton";
import { fieldStyles } from "./FormFields";
import { cn } from "@/lib/utils";
export interface SearchInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type"
> {
  value: string;
  onValueChange: (value: string) => void;
  "aria-label": string;
  clearLabel?: string;
  containerClassName?: string;
}
export function SearchInput({
  value,
  onValueChange,
  clearLabel = "Limpiar búsqueda",
  containerClassName,
  className,
  disabled,
  ...props
}: SearchInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className={cn("relative", containerClassName)}>
      <AppIcon
        name="search"
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant"
      />
      <input
        {...props}
        ref={ref}
        type="text"
        value={value}
        disabled={disabled}
        onChange={(event) => onValueChange(event.target.value)}
        className={cn(fieldStyles, "pl-11 pr-12", className)}
      />
      {value && (
        <IconButton
          icon="close"
          aria-label={clearLabel}
          disabled={disabled}
          className="absolute right-1 top-1/2 -translate-y-1/2"
          onClick={() => {
            onValueChange("");
            ref.current?.focus();
          }}
        />
      )}
    </div>
  );
}
