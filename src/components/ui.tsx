import type { ReactNode } from "react";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`eyebrow ${className}`}>{children}</div>;
}

export function SectionTitle({
  index,
  title,
  lead,
}: {
  index?: string;
  title: string;
  lead?: ReactNode;
}) {
  return (
    <header className="mb-6">
      {title && (
        <div className="flex items-baseline gap-3">
          {index && (
            <span className="num text-[var(--color-gold)] text-sm">{index}</span>
          )}
          <h1 className="font-display text-2xl sm:text-[28px] leading-tight font-semibold text-paper">
            {title}
          </h1>
        </div>
      )}
      {lead && (
        <p className="mt-2 max-w-2xl text-[14.5px] leading-relaxed text-paper-2">{lead}</p>
      )}
    </header>
  );
}

export function Card({
  children,
  className = "",
  flush = false,
}: {
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <div className={`${flush ? "card-flush" : "card"} ${className}`}>{children}</div>
  );
}

export function CardHead({
  title,
  sub,
  right,
}: {
  title: string;
  sub?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-line">
      <div>
        <h3 className="font-display text-[17px] font-semibold text-paper leading-snug">{title}</h3>
        {sub && <p className="mt-0.5 text-[12.5px] text-muted">{sub}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function Stat({
  label,
  value,
  sub,
  accent,
  delay = 0,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  accent?: string;
  delay?: number;
}) {
  return (
    <div
      className="card rise px-5 py-4 relative overflow-hidden"
      style={{ animationDelay: `${delay}ms` }}
    >
      {accent && (
        <span
          className="absolute left-0 top-0 h-full w-[3px]"
          style={{ background: accent }}
        />
      )}
      <div className="eyebrow">{label}</div>
      <div className="num mt-2 text-[26px] sm:text-[30px] leading-none text-paper font-medium">
        {value}
      </div>
      {sub && <div className="mt-2 text-[12.5px] text-muted leading-snug">{sub}</div>}
    </div>
  );
}

export function Pill({
  children,
  color,
  active = false,
  onClick,
  title,
}: {
  children: ReactNode;
  color?: string;
  active?: boolean;
  onClick?: () => void;
  title?: string;
}) {
  const interactive = !!onClick;
  return (
    <button
      type={interactive ? "button" : undefined}
      onClick={onClick}
      title={title}
      disabled={!interactive}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] transition-colors ${
        interactive ? "cursor-pointer hover:border-line-2" : "cursor-default"
      } ${active ? "bg-ink-750 border-line-2 text-paper" : "border-line text-paper-2"}`}
    >
      {color && (
        <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      )}
      {children}
    </button>
  );
}

export function LocBadge({ localidad }: { localidad: string }) {
  const color = localidad === "Tunjuelito" ? "var(--color-tun)" : "var(--color-ken)";
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[12px] num"
      style={{ color }}
    >
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {localidad}
    </span>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="inline-flex rounded-full border border-line bg-ink-900 p-0.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            className={`rounded-full px-3 py-1 text-[12px] transition-colors ${
              active ? "bg-ink-750 text-paper" : "text-muted hover:text-paper-2"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Barra de progreso fina para tablas / listas. */
export function MiniBar({ frac, color }: { frac: number; color: string }) {
  return (
    <div className="h-1.5 w-full rounded-full bg-ink-750 overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{ width: `${Math.max(2, frac * 100)}%`, background: color }}
      />
    </div>
  );
}
