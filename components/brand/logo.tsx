export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`text-[19px] font-semibold tracking-tight text-ink ${className}`}>
      x<span className="text-accent">Fleet</span>
    </span>
  );
}
