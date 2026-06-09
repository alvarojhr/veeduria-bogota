import { useState } from "react";
import type { Meta, Localidad, GlobalAgg, LocalidadAgg } from "../lib/types";
import type { ExplorerFilter } from "../App";
import { Card, CardHead, SectionTitle, Stat, Segmented } from "../components/ui";
import { RankBars } from "../components/charts";
import { fmtInt, fmtMillones, fmtPct, tituloCaso } from "../lib/format";
import { LOCALIDAD_HEX } from "../lib/data";

type Ambito = "Todas" | Localidad;

export function Contratistas({
  meta,
  irAExplorador,
}: {
  meta: Meta;
  irAExplorador: (f: ExplorerFilter) => void;
}) {
  const [ambito, setAmbito] = useState<Ambito>("Todas");
  const agg: GlobalAgg | LocalidadAgg =
    ambito === "Todas" ? meta.agregados.global : meta.agregados.localidades[ambito];
  const con = agg.concentracion;
  const color = ambito === "Todas" ? "var(--color-gold)" : LOCALIDAD_HEX[ambito];

  return (
    <div>
      <SectionTitle
        index="03"
        title="¿Quién recibe los contratos?"
        lead="Ranking de contratistas por número de contratos y por valor recibido. Toque un contratista para ver el detalle de su contratación."
      />

      <div className="mb-5 flex items-center justify-between gap-3 flex-wrap">
        <Segmented<Ambito>
          value={ambito}
          onChange={setAmbito}
          options={[
            { value: "Todas", label: "Ambas localidades" },
            { value: "Tunjuelito", label: "Tunjuelito" },
            { value: "Kennedy", label: "Kennedy" },
          ]}
        />
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Stat label="Contratistas únicos" value={fmtInt(con.contratistasUnicos)} accent={color} />
        <Stat label="Contratos totales" value={fmtInt(con.totalContratos)} accent="var(--color-gold)" />
        <Stat
          label="Top 10 · contratos"
          value={fmtInt(con.top10Contratos)}
          sub={`${fmtPct(con.top10Pct)} del total`}
          accent="var(--color-alert)"
        />
        <Stat
          label="Promedio por contratista"
          value={fmtNum((con.totalContratos / Math.max(1, con.contratistasUnicos)))}
          sub="contratos por persona/firma"
          accent="var(--color-tun)"
        />
      </section>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardHead title="Más contratos" sub="Top 15 por número de contratos" />
          <div className="px-4 py-3">
            <RankBars
              defaultColor={color}
              formatValue={(n) => `${fmtInt(n)}`}
              items={agg.topContratistasPorContratos.slice(0, 15).map((c) => ({
                label: tituloCaso(c.nombre),
                value: c.contratos,
                sub: `${fmtMillones(c.valor)} · doc. ${c.documento || "—"}`,
                color,
                onClick: () => irAExplorador({ texto: c.nombre, localidad: ambito }),
              }))}
            />
          </div>
        </Card>

        <Card>
          <CardHead title="Mayor valor recibido" sub="Top 15 por suma de contratos" />
          <div className="px-4 py-3">
            <RankBars
              defaultColor="var(--color-good)"
              formatValue={fmtMillones}
              items={agg.topContratistasPorValor.slice(0, 15).map((c) => ({
                label: tituloCaso(c.nombre),
                value: c.valor,
                sub: `${fmtInt(c.contratos)} contrato(s) · doc. ${c.documento || "—"}`,
                color: "var(--color-good)",
                onClick: () => irAExplorador({ texto: c.nombre, localidad: ambito }),
              }))}
            />
          </div>
        </Card>
      </div>

      <p className="mt-6 max-w-3xl text-[12.5px] leading-relaxed text-muted">
        Nota metodológica: los contratistas se agrupan por número de identificación y nombre, para
        no fusionar a personas distintas cuando la fuente repite una misma cédula por error de
        transcripción. La presencia recurrente de un contratista es información pública y no
        constituye, por sí sola, indicio de irregularidad.
      </p>
    </div>
  );
}

function fmtNum(n: number): string {
  return new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 }).format(n);
}
