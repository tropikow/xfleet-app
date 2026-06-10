import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { buttonClasses } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import type { Enums } from "@/lib/supabase/database.types";

const previewFleet: {
  plate: string;
  model: string;
  lessee: string;
  status: Enums<"vehicle_status">;
}[] = [
  { plate: "ABC-123", model: "Volvo FH16", lessee: "Minera Andes S.A.", status: "rented" },
  { plate: "DEF-456", model: "Mercedes Sprinter", lessee: "Sin contrato", status: "available" },
  { plate: "GHI-789", model: "Scania Touring", lessee: "Sin contrato", status: "maintenance" },
];

const features = [
  {
    title: "Lista por estado",
    body: "Mira de un vistazo qué está ocupado y qué está libre. La flota en su forma cruda, sin gráficos.",
  },
  {
    title: "Perfiles a fondo",
    body: "Entra a cualquier unidad: vehículo, conductor, manager o cliente, con su historial de contratos.",
  },
  {
    title: "Contratos claros",
    body: "Inicio, fin, costo, recurrencia y vehículos asignados. Un contrato puede cubrir uno o toda una flota.",
  },
  {
    title: "Control de acceso",
    body: "Decide quién entra a tu información con roles de dueño, manager y solo lectura.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link href="/login" className={buttonClasses("ghost", "h-10 px-4")}>
            Iniciar sesión
          </Link>
          <Link href="/signup" className={buttonClasses("primary", "h-10 px-4")}>
            Crear cuenta
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:py-24">
          <div>
            <h1 className="max-w-xl text-[40px] font-semibold leading-[1.1] tracking-tight text-ink md:text-[52px]">
              Controla la logística de tu flota.
            </h1>
            <p className="mt-5 max-w-md text-[18px] leading-7 text-ink-secondary">
              xFleet reúne tus vehículos, contratos, conductores y clientes en un
              solo lugar. Registra cada unidad, sabe quién la maneja y bajo qué
              contrato está alquilada.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className={buttonClasses("primary")}>
                Crear cuenta
              </Link>
              <Link href="/login" className={buttonClasses("secondary")}>
                Iniciar sesión
              </Link>
            </div>
            <p className="mt-4 text-[13px] text-ink-secondary">
              Para dueños y operadores de flotas de carga, pasajeros y valores.
            </p>
          </div>

          <div className="rounded-card bg-surface p-5 shadow-soft md:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-semibold text-ink">Flota</h2>
              <span className="text-[13px] text-ink-secondary">3 vehículos</span>
            </div>
            <ul className="mt-4 flex flex-col gap-2.5">
              {previewFleet.map((v) => (
                <li
                  key={v.plate}
                  className="flex items-center justify-between rounded-field border border-line px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium tabular-nums text-ink">
                      {v.plate}
                    </p>
                    <p className="truncate text-[13px] text-ink-secondary">
                      {v.model} · {v.lessee}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="bg-muted">
          <div className="mx-auto w-full max-w-6xl px-6 py-16 md:py-20">
            <h2 className="max-w-lg text-[28px] font-semibold tracking-tight text-ink">
              La operación, en su forma más simple.
            </h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="rounded-card bg-surface p-6 shadow-soft"
                >
                  <h3 className="text-[17px] font-semibold text-ink">{f.title}</h3>
                  <p className="mt-2 text-[14px] leading-6 text-ink-secondary">
                    {f.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 py-20 text-center">
          <h2 className="mx-auto max-w-xl text-[30px] font-semibold tracking-tight text-ink">
            Empieza a controlar tu flota hoy.
          </h2>
          <div className="mt-7 flex justify-center">
            <Link href="/signup" className={buttonClasses("primary", "px-7")}>
              Crear cuenta
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 sm:flex-row">
          <Logo className="text-[16px]" />
          <p className="text-[13px] text-ink-secondary">
            © 2026 xFleet · Logística operativa de flotas
          </p>
        </div>
      </footer>
    </div>
  );
}
