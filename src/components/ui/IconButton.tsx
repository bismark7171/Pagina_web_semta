import React from "react";
import { ControlButton } from "./ControlButton";
import { AppIcon } from "./AppIcon";
import { cn } from "@/lib/utils";
export interface IconButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  icon: string;
  "aria-label": string;
}
export function IconButton({ icon, className, type = "button", ...props }: IconButtonProps) {
  return (
    <ControlButton
      type={type}
      className={cn(
        "inline-flex min-h-10 min-w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface",
        className,
      )}
      {...props}
    >
      <AppIcon name={icon} className="text-[20px]" />
    </ControlButton>
  );
}
