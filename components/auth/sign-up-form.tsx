"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { createClient } from "@/lib/supabase/client";
import {
  authErrorMessage,
  validateEmail,
  validatePassword,
  validatePasswordConfirm,
  validateRequired,
  type FieldError,
} from "@/lib/validation/auth";

type Errors = {
  fullName?: FieldError;
  businessName?: FieldError;
  email?: FieldError;
  password?: FieldError;
  confirm?: FieldError;
};

export function SignUpForm() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  function validateAll(): Errors {
    return {
      fullName: validateRequired(fullName, "tu nombre"),
      businessName: validateRequired(businessName, "el nombre de tu negocio"),
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: validatePasswordConfirm(password, confirm),
    };
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = validateAll();
    setErrors(next);
    if (Object.values(next).some(Boolean)) return;

    setLoading(true);
    setFormError(null);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, business_name: businessName },
        emailRedirectTo:
          typeof window !== "undefined" ? `${window.location.origin}/` : undefined,
      },
    });

    if (error) {
      setLoading(false);
      setFormError(authErrorMessage(error.message));
      return;
    }

    if (data.session) {
      router.push("/");
      router.refresh();
      return;
    }

    setLoading(false);
    setDone(true);
  }

  if (done) {
    return (
      <div
        role="status"
        className="rounded-card border border-line bg-muted px-5 py-6 text-center"
      >
        <p className="text-[17px] font-semibold text-ink">Revisa tu correo</p>
        <p className="mt-1.5 text-[15px] leading-6 text-ink-secondary">
          Te enviamos un enlace a <span className="text-ink">{email}</span> para
          confirmar tu cuenta y activar tu negocio.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {formError && (
        <div
          role="alert"
          className="rounded-field border border-status-occupied/30 bg-status-occupied-bg px-3.5 py-3 text-[13px] text-status-occupied"
        >
          {formError}
        </div>
      )}

      <TextField
        label="Tu nombre"
        autoComplete="name"
        placeholder="Ana Pérez"
        value={fullName}
        error={errors.fullName}
        onChange={(e) => setFullName(e.target.value)}
        onBlur={() =>
          setErrors((p) => ({
            ...p,
            fullName: validateRequired(fullName, "tu nombre"),
          }))
        }
      />

      <TextField
        label="Nombre del negocio"
        autoComplete="organization"
        placeholder="TransAndes S.A."
        hint="Será tu organización en xFleet. Puedes cambiarlo después."
        value={businessName}
        error={errors.businessName}
        onChange={(e) => setBusinessName(e.target.value)}
        onBlur={() =>
          setErrors((p) => ({
            ...p,
            businessName: validateRequired(businessName, "el nombre de tu negocio"),
          }))
        }
      />

      <TextField
        label="Correo"
        type="email"
        autoComplete="email"
        placeholder="tu@empresa.com"
        value={email}
        error={errors.email}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => setErrors((p) => ({ ...p, email: validateEmail(email) }))}
      />

      <TextField
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        hint="Mínimo 8 caracteres."
        value={password}
        error={errors.password}
        onChange={(e) => setPassword(e.target.value)}
        onBlur={() =>
          setErrors((p) => ({ ...p, password: validatePassword(password) }))
        }
      />

      <TextField
        label="Confirmar contraseña"
        type="password"
        autoComplete="new-password"
        placeholder="••••••••"
        value={confirm}
        error={errors.confirm}
        onChange={(e) => setConfirm(e.target.value)}
        onBlur={() =>
          setErrors((p) => ({
            ...p,
            confirm: validatePasswordConfirm(password, confirm),
          }))
        }
      />

      <Button type="submit" disabled={loading} className="mt-1 w-full">
        {loading ? "Creando cuenta…" : "Crear cuenta"}
      </Button>
    </form>
  );
}
