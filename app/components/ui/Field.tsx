import React from "react";

export function Field({
  label,
  htmlFor,
  error,
  hint,
  children,
  className = "",
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label
        htmlFor={htmlFor}
        className="text-xs font-semibold tracking-wide text-ink"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-xs font-medium text-terra-700">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-ink-soft">{hint}</p>
      ) : null}
    </div>
  );
}

const INPUT_BASE =
  "w-full min-h-[44px] rounded-control border hairline bg-paper-light px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft/60 transition-colors duration-fast focus:border-terra-600 focus:outline-none";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }
>(function Input({ hasError, className = "", ...props }, ref) {
  return (
    <input
      ref={ref}
      className={`${INPUT_BASE} ${
        hasError ? "border-terra-600 bg-terra-100/40" : ""
      } ${className}`}
      {...props}
    />
  );
});

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { hasError?: boolean }
>(function Select({ hasError, className = "", children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={`${INPUT_BASE} ${
        hasError ? "border-terra-600 bg-terra-100/40" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </select>
  );
});

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
>(function Textarea({ hasError, className = "", ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={`${INPUT_BASE} min-h-[88px] resize-y ${
        hasError ? "border-terra-600 bg-terra-100/40" : ""
      } ${className}`}
      {...props}
    />
  );
});
