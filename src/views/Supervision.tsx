import type { Meta } from "../lib/types";
import type { ExplorerFilter } from "../App";
import { Card, CardHead, SectionTitle, Stat } from "../components/ui";
import { RankBars } from "../components/charts";
import { fmtInt, fmtMillones, fmtPct, tituloCaso } from "../lib/format";

export function Supervision({
  meta,
  irAExplorador,
}: {
  meta: Meta;
  irAExplorador: (f: ExplorerFilter) => void;
}) {
  const ken = meta.agregados.localidades.Kennedy;
  const sup = ken.supervisores.filter(
    (s) => s.clave && s.clave !== "Sin dato" && s.clave.toUpperCase() !== "N/A",
  );
  const totalSup = sup.reduce((a, s) => a + s.contratos, 0);
  const top = sup[0];

  return (
    <div>
      <SectionTitle
        index="04"
        title="La supervisión de los contratos"
        lead="En Kennedy, la supervisión de los contratos —responsable de vigilar su correcta ejecución— recae en muy pocas personas. Tunjuelito no reportó este dato en la respuesta."
      />

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <Stat label="Supervisores (Kennedy)" value={fmtInt(sup.length)} accent="var(--color-ken)" />
        <Stat label="Contratos supervisados" value={fmtInt(totalSup)} accent="var(--color-gold)" />
        <Stat
          label="Mayor carga"
          value={fmtInt(top?.contratos ?? 0)}
          sub={top ? tituloCaso(top.clave) : ""}
          accent="var(--color-alert)"
        />
        <Stat
          label="Concentración"
          value={fmtPct(((top?.contratos ?? 0) / Math.max(1, totalSup)) * 100, 0)}
          sub="en una sola persona"
          accent="var(--color-alert)"
        />
      </section>

      <Card className="mb-4">
        <CardHead title="Carga por supervisor" sub="Número de contratos a cargo · Kennedy" />
        <div className="px-4 py-4">
          <RankBars
            defaultColor="var(--color-ken)"
            formatValue={fmtInt}
            items={sup.map((s) => ({
              label: tituloCaso(s.clave),
              value: s.contratos,
              sub: `${fmtMillones(s.valor)} supervisados`,
              color: "var(--color-ken)",
              onClick: () => irAExplorador({ texto: s.clave, localidad: "Kennedy" }),
            }))}
          />
        </div>
      </Card>

      <Card>
        <div className="px-5 py-5">
          <p className="text-[14.5px] leading-relaxed text-paper-2">
            {top && (
              <>
                Una sola persona,{" "}
                <strong className="text-paper">{tituloCaso(top.clave)}</strong>, figura como
                responsable de{" "}
                <strong className="text-gold num">{fmtInt(top.contratos)}</strong> contratos —
                el <strong className="num">{fmtPct((top.contratos / Math.max(1, totalSup)) * 100, 1)}</strong>{" "}
                del total supervisado en Kennedy.
              </>
            )}
          </p>
          <p className="mt-3 text-[13px] leading-relaxed text-muted">
            La concentración de la supervisión es un indicador relevante para el control
            social: una carga muy alta puede afectar la capacidad real de vigilar la ejecución
            de cada contrato. Esta observación se basa exclusivamente en los datos reportados
            y no implica juicio sobre la gestión de las personas mencionadas.
          </p>
        </div>
      </Card>
    </div>
  );
}
