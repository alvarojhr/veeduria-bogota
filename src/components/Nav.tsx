export type ViewId =
  | "panorama"
  | "comparativo"
  | "contratistas"
  | "supervision"
  | "explorador"
  | "acerca";

export const VIEWS: { id: ViewId; label: string; n: string; desc: string }[] = [
  { id: "panorama", label: "Panorama", n: "01", desc: "Visión general" },
  { id: "comparativo", label: "Comparativo", n: "02", desc: "Tunjuelito · Kennedy" },
  { id: "contratistas", label: "Contratistas", n: "03", desc: "Concentración" },
  { id: "supervision", label: "Supervisión", n: "04", desc: "Kennedy" },
  { id: "explorador", label: "Explorador", n: "05", desc: "Todos los contratos" },
  { id: "acerca", label: "Acerca", n: "06", desc: "Fuentes y método" },
];

export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="20" fill="none" stroke="var(--color-gold)" strokeWidth="3.5" />
      <circle cx="32" cy="32" r="7.5" fill="var(--color-tun)" />
      <path
        d="M12 32 Q32 12 52 32 Q32 52 12 32 Z"
        fill="none"
        stroke="var(--color-paper)"
        strokeWidth="2"
        opacity="0.35"
      />
    </svg>
  );
}

function Wordmark() {
  return (
    <div className="flex items-center gap-2.5">
      <BrandMark />
      <div className="leading-none">
        <div className="font-display text-[18px] font-semibold tracking-tight text-paper">
          Veeduría
        </div>
        <div className="eyebrow mt-0.5" style={{ letterSpacing: "0.18em" }}>
          Ciudadana
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  view,
  setView,
  generadoEn,
}: {
  view: ViewId;
  setView: (v: ViewId) => void;
  generadoEn?: string;
}) {
  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[252px] flex-col border-r border-line bg-ink-950/70 backdrop-blur-sm px-5 py-6 z-20">
      <Wordmark />
      <nav className="mt-9 flex flex-col gap-0.5">
        {VIEWS.map((v) => {
          const active = v.id === view;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => setView(v.id)}
              aria-current={active ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded px-3 py-2.5 text-left transition-colors ${
                active ? "bg-ink-800" : "hover:bg-ink-850"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-[2.5px] -translate-y-1/2 rounded-full bg-gold" />
              )}
              <span
                className={`num text-[11px] ${active ? "text-gold" : "text-muted-2"}`}
              >
                {v.n}
              </span>
              <span className="min-w-0">
                <span
                  className={`block text-[14px] leading-tight ${
                    active ? "text-paper font-medium" : "text-paper-2"
                  }`}
                >
                  {v.label}
                </span>
                <span className="block text-[11px] text-muted leading-tight">{v.desc}</span>
              </span>
            </button>
          );
        })}
      </nav>
      <div className="mt-auto pt-6 text-[11px] text-muted-2 leading-relaxed">
        <div className="hairline pt-4">
          Datos abiertos · SECOP
          <br />
          Vigencias 2023–2026
          {generadoEn && (
            <>
              <br />
              Actualizado {generadoEn.slice(0, 10)}
            </>
          )}
        </div>
      </div>
    </aside>
  );
}

export function MobileNav({
  view,
  setView,
}: {
  view: ViewId;
  setView: (v: ViewId) => void;
}) {
  return (
    <header className="lg:hidden sticky top-0 z-30 border-b border-line bg-ink-950/90 backdrop-blur">
      <div className="flex items-center justify-between px-4 py-3">
        <Wordmark />
      </div>
      <div className="relative">
        <nav className="flex gap-1.5 overflow-x-auto px-3 pb-2 -mt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {VIEWS.map((v) => {
            const active = v.id === view;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setView(v.id)}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-[12.5px] whitespace-nowrap transition-colors ${
                  active
                    ? "border-gold/50 bg-ink-800 text-paper"
                    : "border-line text-paper-2"
                }`}
              >
                <span className="num text-[10px] text-muted-2 mr-1.5">{v.n}</span>
                {v.label}
              </button>
            );
          })}
        </nav>
        <span
          aria-hidden
          className="pointer-events-none absolute right-0 top-0 bottom-2 w-10 bg-gradient-to-l from-ink-950 to-transparent"
        />
      </div>
    </header>
  );
}
