import { useState } from "react";
import type { Meta } from "../lib/types";
import type { ExplorerFilter } from "../App";
import { Card, CardHead, Stat, Eyebrow, Segmented, SectionTitle } from "../components/ui";
import { GroupedColumns, TimeArea, Donut, Histogram } from "../components/charts";
import { fmtInt, fmtMillones, fmtCOP, fmtPct } from "../lib/format";
import { LOCALIDAD_HEX } from "../lib/data";

export function Panorama({
  meta,
  irAExplorador,
}: {
  meta: Meta;
  irAExplorador: (f: ExplorerFilter) => void;
}) {
  const g = meta.agregados.global;
  const k = g.kpis;
  const [metricYear, setMetricYear] = useState<"contratos" | "valor">("contratos");
  const [metricTime, setMetricTime] = useState<"contratos" | "valor">("contratos");

  const years = g.porAnio.map((a) => a.anio);
  const tun = meta.agregados.localidades.Tunjuelito;
  const ken = meta.agregados.localidades.Kennedy;
  const seriesYear = [
    {
      name: "Tunjuelito",
      color: LOCALIDAD_HEX.Tunjuelito,
      values: years.map(
        (y) =>
          (metricYear === "contratos"
            ? tun.porAnio.find((a) => a.anio === y)?.contratos
            : tun.porAnio.find((a) => a.anio === y)?.valor) ?? 0,
      ),
    },
    {
      name: "Kennedy",
      color: LOCALIDAD_HEX.Kennedy,
      values: years.map(
        (y) =>
          (metricYear === "contratos"
            ? ken.porAnio.find((a) => a.anio === y)?.contratos
            : ken.porAnio.find((a) => a.anio === y)?.valor) ?? 0,
      ),
    },
  ];

  const modSlices = g.porModalidad
    .filter((m) => m.clave !== "TERMINADO" && m.clave !== "N/A")
    .slice(0, 5)
    .map((m, i) => ({
      label: tituloModalidad(m.clave),
      value: m.contratos,
      color: MOD_COLORS[i % MOD_COLORS.length],
    }));

  return (
    <div>
      {/* ---------------- portada del expediente ---------------- */}
      <section className="rise mb-12">
        <Eyebrow>
          Expediente de contratación · Radicado 20265620094431 · Respuesta No. 1
        </Eyebrow>
        <h1 className="font-display mt-3 text-[38px] sm:text-[54px] leading-[0.98] font-semibold text-paper">
          La contratación local,
          <br />
          <span className="text-gold">contrato por contrato.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-[15.5px] leading-relaxed text-paper-2">
          Análisis ciudadano de la contratación pública de las alcaldías locales de{" "}
          <strong className="text-paper">Tunjuelito</strong> y{" "}
          <strong className="text-paper">Kennedy</strong> (Bogotá) entre 2023 y 2026.
          Información abierta del SECOP, organizada para el control social.
        </p>
      </section>

      {/* ---------------- KPIs principales ---------------- */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Stat
          label="Contratos"
          value={fmtInt(k.contratos)}
          sub={`${fmtInt(meta.agregados.localidades.Tunjuelito.kpis.contratos)} Tunjuelito · ${fmtInt(meta.agregados.localidades.Kennedy.kpis.contratos)} Kennedy`}
          accent="var(--color-gold)"
          delay={0}
        />
        <Stat
          label="Valor contratado"
          value={fmtMillones(k.valorTotal)}
          sub={fmtCOP(k.valorTotal)}
          accent="var(--color-good)"
          delay={70}
        />
        <Stat
          label="Contratistas"
          value={fmtInt(k.contratistasUnicos)}
          sub="Personas y firmas distintas"
          accent="var(--color-tun)"
          delay={140}
        />
        <Stat
          label="Periodo"
          value="2023–26"
          sub={`${meta.rangoFechas.min ?? ""} → ${meta.rangoFechas.max ?? ""}`}
          accent="var(--color-ken)"
          delay={210}
        />
      </section>

      {/* ---------------- por año ---------------- */}
      <section className="grid lg:grid-cols-5 gap-4 mb-4">
        <Card className="lg:col-span-3">
          <CardHead
            title="Contratación por vigencia"
            sub="Comparación anual entre localidades"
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
            <Legend />
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHead title="Modalidad de selección" sub="Participación por número de contratos" />
          <div className="px-5 py-5">
            <Donut
              slices={modSlices}
              centerTop={fmtPct(
                (modSlices[0]?.value ?? 0) / Math.max(1, k.contratos) * 100,
                0,
              )}
              centerBottom="Directa"
            />
            <p className="mt-4 text-[12px] text-muted leading-relaxed">
              El <strong className="text-paper-2">{fmtPct((modSlices[0]?.value ?? 0) / Math.max(1, k.contratos) * 100, 1)}</strong>{" "}
              de los contratos se adjudicó por contratación directa.
            </p>
          </div>
        </Card>
      </section>

      {/* ---------------- ritmo temporal ---------------- */}
      <Card className="mb-4">
        <CardHead
          title="Ritmo de contratación"
          sub="Contratos con fecha de inicio, por mes"
          right={
            <Segmented
              value={metricTime}
              onChange={setMetricTime}
              options={[
                { value: "contratos", label: "N.º" },
                { value: "valor", label: "Valor" },
              ]}
            />
          }
        />
        <div className="px-4 py-4">
          <TimeArea
            points={g.porMes}
            metric={metricTime}
            formatValue={(n) => (metricTime === "valor" ? fmtMillones(n) : `${fmtInt(n)} contratos`)}
          />
          {(() => {
            const sinFecha =
              meta.totalContratos - g.porMes.reduce((a, m) => a + m.contratos, 0);
            return sinFecha > 0 ? (
              <p className="mt-2 px-1 text-[11.5px] text-muted">
                Nota: {fmtInt(sinFecha)} contratos no reportan fecha de inicio en la fuente y no
                aparecen en esta serie mensual (sí cuentan en los totales y en la vista anual por
                vigencia).
              </p>
            ) : null;
          })()}
        </div>
      </Card>

      {/* ---------------- distribución de valores ---------------- */}
      <section className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHead title="Tamaño de los contratos" sub="Distribución por rango de valor" />
          <div className="px-5 py-5">
            <Histogram bins={g.histograma} />
          </div>
        </Card>
        <Card className="flex flex-col">
          <CardHead title="Una señal para la veeduría" />
          <div className="px-5 py-5 flex-1 flex flex-col gap-4">
            <p className="text-[14px] leading-relaxed text-paper-2">
              Diez contratistas concentran el{" "}
              <strong className="text-gold num">
                {fmtPct(g.concentracion.top10Pct)}
              </strong>{" "}
              de todos los contratos registrados ({fmtInt(g.concentracion.top10Contratos)} de{" "}
              {fmtInt(g.concentracion.totalContratos)}).
            </p>
            <p className="text-[13px] leading-relaxed text-muted">
              La concentración no implica irregularidad, pero es uno de los indicadores
              que la veeduría ciudadana suele revisar. Explore quiénes son y qué contrataron.
            </p>
            <button
              type="button"
              onClick={() => irAExplorador({})}
              className="mt-auto self-start rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-[13px] text-gold transition-colors hover:bg-gold/20"
            >
              Abrir el explorador de contratos →
            </button>
          </div>
        </Card>
      </section>

      <div className="mt-10">
        <SectionTitle
          index="↳"
          title=""
          lead={
            <span className="text-muted">
              Recorra las secciones del expediente en el menú: comparativo entre localidades,
              análisis de contratistas, supervisión y el explorador detallado.
            </span>
          }
        />
      </div>
    </div>
  );
}

const MOD_COLORS = [
  "var(--color-gold)",
  "var(--color-tun)",
  "var(--color-ken)",
  "#7d83f0",
  "#c878b8",
];

function Legend() {
  return (
    <div className="mt-3 flex items-center justify-center gap-5 text-[12px]">
      <span className="flex items-center gap-1.5 text-paper-2">
        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: LOCALIDAD_HEX.Tunjuelito }} />
        Tunjuelito
      </span>
      <span className="flex items-center gap-1.5 text-paper-2">
        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: LOCALIDAD_HEX.Kennedy }} />
        Kennedy
      </span>
    </div>
  );
}

export function tituloModalidad(canon: string): string {
  const map: Record<string, string> = {
    "CONTRATACION DIRECTA": "Contratación directa",
    "LICITACION PUBLICA": "Licitación pública",
    "SELECCION ABREVIADA MENOR CUANTIA": "Sel. abreviada — menor cuantía",
    "MINIMA CUANTIA": "Mínima cuantía",
    "SELECCION ABREVIADA ACUERDO MARCO": "Sel. abreviada — acuerdo marco",
    "SELECCION ABREVIADA SUBASTA INVERSA": "Sel. abreviada — subasta inversa",
    "CONCURSO DE MERITOS ABIERTOS": "Concurso de méritos",
    "SELECCION ABREVIADA POR BOLSA": "Sel. abreviada — bolsa",
  };
  return map[canon] ?? canon.charAt(0) + canon.slice(1).toLowerCase();
}
