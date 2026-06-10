export type FieldError = string | null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

export function validateRequired(value: string, label: string): FieldError {
  return value.trim() ? null : `Ingresa ${label}.`;
}

export function validateEmail(value: string): FieldError {
  if (!value.trim()) return "Ingresa tu correo.";
  if (!EMAIL_RE.test(value)) return "Ingresa un correo válido.";
  return null;
}

export function validatePassword(value: string): FieldError {
  if (!value) return "Ingresa tu contraseña.";
  if (value.length < MIN_PASSWORD) return `Usa al menos ${MIN_PASSWORD} caracteres.`;
  return null;
}

export function validatePasswordConfirm(
  password: string,
  confirm: string,
): FieldError {
  if (!confirm) return "Confirma tu contraseña.";
  if (password !== confirm) return "Las contraseñas no coinciden.";
  return null;
}

// Maps raw Supabase auth errors to plain-language Spanish for the operator.
export function authErrorMessage(raw: string): string {
  const message = raw.toLowerCase();
  if (message.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  if (message.includes("email not confirmed")) {
    return "Confirma tu correo antes de iniciar sesión.";
  }
  if (message.includes("already registered") || message.includes("already exists")) {
    return "Ya existe una cuenta con este correo.";
  }
  if (message.includes("rate limit") || message.includes("too many")) {
    return "Demasiados intentos. Espera un momento e inténtalo de nuevo.";
  }
  return "Algo salió mal. Inténtalo de nuevo.";
}
