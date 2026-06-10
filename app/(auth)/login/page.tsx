import type { Metadata } from "next";
import Link from "next/link";

import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = {
  title: "Iniciar sesión — xFleet",
};

export default function LoginPage() {
  return (
    <div className="rounded-card bg-surface p-8 shadow-soft">
      <h1 className="text-[26px] font-semibold tracking-tight text-ink">
        Inicia sesión
      </h1>
      <p className="mt-1.5 text-[15px] text-ink-secondary">
        Accede al control de tu flota.
      </p>

      <div className="mt-7">
        <SignInForm />
      </div>

      <p className="mt-6 text-center text-[14px] text-ink-secondary">
        ¿No tienes cuenta?{" "}
        <Link href="/signup" className="font-medium text-accent hover:underline">
          Crear cuenta
        </Link>
      </p>
    </div>
  );
}
