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
} from "@/lib/validation/auth";

type Errors = { email?: string | null; password?: string | null };

export function SignInForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next: Errors = {
      email: validateEmail(email),
      password: validatePassword(password),
    };
    setErrors(next);
    setTouched({ email: true, password: true });
    if (next.email || next.password) return;

    setLoading(true);
    setFormError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setLoading(false);
      setFormError(authErrorMessage(error.message));
      return;
    }
    router.push("/");
    router.refresh();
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
        label="Correo"
        type="email"
        autoComplete="email"
        placeholder="tu@empresa.com"
        value={email}
        error={touched.email ? errors.email : null}
        onChange={(e) => setEmail(e.target.value)}
        onBlur={() => {
          setTouched((t) => ({ ...t, email: true }));
          setErrors((p) => ({ ...p, email: validateEmail(email) }));
        }}
      />

      <TextField
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        placeholder="••••••••"
        value={password}
        error={touched.password ? errors.password : null}
        onChange={(e) => setPassword(e.target.value)}
        onBlur={() => {
          setTouched((t) => ({ ...t, password: true }));
          setErrors((p) => ({ ...p, password: validatePassword(password) }));
        }}
      />

      <Button type="submit" disabled={loading} className="mt-1 w-full">
        {loading ? "Ingresando…" : "Iniciar sesión"}
      </Button>
    </form>
  );
}
