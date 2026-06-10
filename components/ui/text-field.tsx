"use client";

import { useId, useState, type InputHTMLAttributes } from "react";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  error?: string | null;
  hint?: string;
};

export function TextField({
  label,
  error,
  hint,
  type = "text",
  className = "",
  ...props
}: TextFieldProps) {
  const id = useId();
  const [reveal, setReveal] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && reveal ? "text" : type;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const borderState = error
    ? "border-status-occupied focus:border-status-occupied focus:ring-status-occupied/20"
    : "border-line focus:border-accent focus:ring-accent/30";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-medium text-ink-secondary">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`h-11 w-full rounded-field border bg-surface px-3.5 text-[15px] text-ink placeholder:text-ink-secondary/50 transition-colors focus:outline-none focus:ring-2 ${borderState} ${isPassword ? "pr-20" : ""} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((v) => !v)}
            className="absolute inset-y-0 right-0 flex items-center px-3.5 text-[13px] font-medium text-accent"
            aria-label={reveal ? "Ocultar contraseña" : "Mostrar contraseña"}
          >
            {reveal ? "Ocultar" : "Mostrar"}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-[13px] text-status-occupied">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-[13px] text-ink-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
