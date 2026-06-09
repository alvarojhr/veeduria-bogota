import { useState } from "react";
import type { Meta, LocalidadAgg } from "../lib/types";
import { Card, CardHead, SectionTitle, Segmented } from "../components/ui";
import { GroupedColumns } from "../components/charts";
import { fmtInt, fmtMillones, fmtCOP, fmtPct } from "../lib/format";
import { LOCALIDAD_HEX } from "../lib/data";

const TUN = LOCALIDAD_HEX.Tunjuelito;
const KEN = LOCALIDAD_HEX.Kennedy;

export function Comparativo({ meta }: { meta: Meta }) {
  const tun = meta.agregados.localidades.Tunjuelito;
  const ken = meta.agregados.localidades.Kennedy;
  const [metricYear, setMetricYear] = useState<"contratos" | "valor">("valor");
  const years = meta.agregados.global.porAnio.map((a) => a.anio);

  const rows: { label: string; t: number; k: number; fmt: (n: number) => string; hint?: string }[] = [
    { label: "Contratos suscritos", t: tun.kpis.contratos, k: ken.kpis.contratos, fmt: fmtInt },
    { label: "Valor contratado", t: tun.kpis.valorTotal, k: ken.kpis.valorTotal, fmt: fmtMillones },
    { label: "Valor promedio", t: tun.kpis.valorPromedio, k: ken.kpis.valorPromedio, fmt: fmtMillones, hint: "por contrato" },
    { label: "Contratistas únicos", t: tun.kpis.contratistasUnicos, k: ken.kpis.contratistasUnicos, fmt: fmtInt },
    {
      label: "Concentración (top 10)",
      t: tun.concentracion.top10Pct,
      k: ken.concentracion.top10Pct,
      fmt: (n) => fmtPct(n, 1),
      hint: "% de contratos en 10 contratistas",
    },
  ];

  const seriesYear = [
    {
      name: "Tunjuelito",
      color: TUN,
      values: years.map((y) => valFor(tun, y, metricYear)),
    },
    {
      name: "Kennedy",
      color: KEN,
      values: years.map((y) => valFor(ken, y, metricYear)),
    },
  ];

  return (
    <div>
      <SectionTitle
        index="02"
        title="Tunjuelito frente a Kennedy"
        lead="Dos alcaldías locales, dos escalas de contratación. La barra muestra cómo se reparte cada indicador entre ambas localidades."
      />

      {/* Encabezado versus */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <LocCard nombre="Tunjuelito" color={TUN} agg={tun} sub="Localidad 6" />
        <LocCard nombre="Kennedy" color={KEN} agg={ken} sub="Localidad 8 · FDLK" />
      </div>

      <Card className="mb-4">
        <CardHead title="Indicadores enfrentados" sub="Tunjuelito · Kennedy" />
        <div className="px-5 py-5 flex flex-col gap-5">
          {rows.map((r) => (
            <DivergingRow key={r.label} {...r} />
          ))}
        </div>
      </Card>

      <Card>
        <CardHead
          title="Trayectoria por vigencia"
          sub="Evolución anual comparada"
          right={
            <Segmented
              value={metricYear}
              onChange={setMetricYear}
              options={[
                { value: "contratos", label: "N.º" },
                { value: "valor", label: "Valor" },
              ]}
            />
          }
        />
        <div className="px-3 py-4">
          <GroupedColumns
            categories={years}
            series={seriesYear}
            unit={metricYear === "valor" ? "$" : ""}
            formatValue={(n) => (metricYear === "valor" ? fmtMillones(n) : fmtInt(n))}
          />
        </div>
      </Card>
    </div>
  );
}

function valFor(agg: LocalidadAgg, year: number, metric: "contratos" | "valor") {
  const r = agg.porAnio.find((a) => a.anio === year);
  return (metric === "contratos" ? r?.contratos : r?.valor) ?? 0;
}

function LocCard({
  nombre,
  sub,
  color,
  agg,
}: {
  nombre: string;
  sub: string;
  color: string;
  agg: LocalidadAgg;
}) {
  return (
    <div className="card p-4 relative overflow-hidden">
      <span className="absolute inset-x-0 top-0 h-[3px]" style={{ background: color }} />
      <div className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full" style={{ background: color }} />
        <h3 className="font-display text-lg font-semibold text-paper">{nombre}</h3>
      </div>
      <p className="eyebrow mt-1">{sub}</p>
      <div className="num mt-3 text-[22px] sm:text-[26px] text-paper leading-none">
        {fmtMillones(agg.kpis.valorTotal)}
      </div>
      <p className="mt-1 text-[12px] text-muted">
        {fmtInt(agg.kpis.contratos)} contratos · {fmtCOP(agg.kpis.valorTotal)}
      </p>
    </div>
  );
}

function DivergingRow({
  label,
  t,
  k,
  fmt,
  hint,
}: {
  label: string;
  t: number;
  k: number;
  fmt: (n: number) => string;
  hint?: string;
}) {
  const total = t + k || 1;
  const ft = (t / total) * 100;
  const fk = (k / total) * 100;
  const tWins = t >= k;
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="num text-[13px]" style={{ color: TUN }}>
          {fmt(t)}
        </span>
        <span className="text-[12.5px] text-paper-2 text-center px-2">
          {label}
          {hint && <span className="block text-[10.5px] text-muted-2">{hint}</span>}
        </span>
        <span className="num text-[13px]" style={{ color: KEN }}>
          {fmt(k)}
        </span>
      </div>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-ink-750">
        <div
          className="h-full rounded-l-full transition-all"
          style={{ width: `${ft}%`, background: TUN, opacity: tWins ? 1 : 0.55 }}
        />
        <div className="w-px bg-ink-900" />
        <div
          className="h-full rounded-r-full transition-all"
          style={{ width: `${fk}%`, background: KEN, opacity: !tWins ? 1 : 0.55 }}
        />
      </div>
    </div>
  );
}
