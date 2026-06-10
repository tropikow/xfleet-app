import type { Enums } from "@/lib/supabase/database.types";

type Status = Enums<"vehicle_status">;

const config: Record<Status, { label: string; className: string }> = {
  available: {
    label: "Disponible",
    className: "bg-status-available-bg text-status-available",
  },
  rented: {
    label: "Ocupado",
    className: "bg-status-occupied-bg text-status-occupied",
  },
  maintenance: {
    label: "Mantenimiento",
    className: "bg-status-maintenance-bg text-status-maintenance",
  },
  out_of_service: {
    label: "Fuera de servicio",
    className: "bg-status-idle-bg text-status-idle",
  },
};

export function StatusBadge({ status }: { status: Status }) {
  const { label, className } = config[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-medium ${className}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {label}
    </span>
  );
}
