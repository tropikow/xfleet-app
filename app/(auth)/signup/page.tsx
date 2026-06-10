import type { Metadata } from "next";
import Link from "next/link";

import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = {
  title: "Crear cuenta — xFleet",
};

export default function SignUpPage() {
  return (
    <div className="rounded-card bg-surface p-8 shadow-soft">
      <h1 className="text-[26px] font-semibold tracking-tight text-ink">
        Crea tu cuenta
      </h1>
      <p className="mt-1.5 text-[15px] text-ink-secondary">
        Empieza a controlar tu operación logística.
      </p>

      <div className="mt-7">
        <SignUpForm />
      </div>

      <p className="mt-6 text-center text-[14px] text-ink-secondary">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" className="font-medium text-accent hover:underline">
          Iniciar sesión
        </Link>
      </p>
    </div>
  );
}
