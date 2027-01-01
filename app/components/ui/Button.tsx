import React from "react";
import Link from "next/link";

export type ButtonVariant = "primary" | "terra" | "wa" | "ghost" | "subtle" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-pine-800 text-paper hover:bg-pine-700 border border-pine-800 shadow-card",
  terra:
    "bg-terra-600 text-paper-light hover:bg-terra-700 border border-terra-600 shadow-card",
  wa:
    "bg-wa-500 text-ink hover:bg-wa-600 border border-wa-600/30 shadow-card font-semibold",
  ghost:
    "bg-transparent text-ink hover:bg-paper-deep border hairline",
  subtle:
    "bg-paper-deep text-ink hover:bg-paper-3 border hairline",
  danger:
    "bg-terra-100 text-terra-700 hover:bg-terra-600 hover:text-paper-light border border-terra-700/20",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[40px] px-3.5 py-2 text-xs gap-1.5",
  md: "min-h-[44px] px-4.5 py-2.5 text-sm gap-2",
  lg: "min-h-[48px] px-6 py-3 text-base gap-2.5",
};

const BASE_CLASSES =
  "inline-flex items-center justify-center rounded-control font-sans font-medium transition-all duration-fast ease-enter active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none select-none cursor-pointer whitespace-nowrap";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export interface ButtonLinkProps {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
  target?: string;
  rel?: string;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  children,
  onClick,
  ariaLabel,
  target,
  rel,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      target={target}
      rel={rel}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
    >
      {children}
    </Link>
  );
}
