import { useEffect, useMemo, useState } from "react";
import type { Contract, Meta, Localidad } from "../lib/types";
import type { ExplorerFilter } from "../App";
import { loadContracts } from "../lib/data";
import { SectionTitle, LocBadge } from "../components/ui";
import { tituloModalidad } from "./Panorama";
import { fmtInt, fmtCOP, fmtMillones, fmtFecha, tituloCaso } from "../lib/format";

type SortKey = "valor" | "fecha" | "contratista" | "vigencia";
const PAGE = 30;

const inputCls =
  "rounded border border-line bg-ink-850 px-3 py-2 text-[13px] text-paper placeholder:text-muted-2 focus:border-line-2 outline-none";

export function Explorador({
  meta,
  initialFilter,
}: {
  meta: Meta;
  initialFilter: ExplorerFilter;
}) {
  const [rows, setRows] = useState<Contract[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const [texto, setTexto] = useState(initialFilter.texto ?? "");
  const [loc, setLoc] = useState<Localidad | "Todas">(
    (initialFilter.localidad as Localidad | "Todas") ?? "Todas",
  );
  const [vig, setVig] = useState<number | "Todas">(initialFilter.vigencia ?? "Todas");
  const [mod, setMod] = useState<string>("Todas");
  const [soloConValor, setSoloConValor] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("valor");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const [expandido, setExpandido] = useState<number | null>(null);

  useEffect(() => {
    loadContracts()
      .then(setRows)
      .catch((e) => setErr(String(e?.message ?? e)));
  }, []);

  // re-sincroniza si llega un filtro desde otra vista
  useEffect(() => {
    setTexto(initialFilter.texto ?? "");
    setLoc((initialFilter.localidad as Localidad | "Todas") ?? "Todas");
    setVig(initialFilter.vigencia ?? "Todas");
    setPage(0);
  }, [initialFilter]);

  const modalidades = useMemo(() => {
    const set = new Map<string, string>();
    meta.agregados.global.porModalidad.forEach((m) => {
      if (m.clave !== "TERMINADO" && m.clave !== "N/A")
        set.set(m.clave, tituloModalidad(m.clave));
    });
    return [...set.entries()];
  }, [meta]);

  const filtrados = useMemo(() => {
    if (!rows) return [];
    const q = texto.trim().toLowerCase();
    const out = rows.filter((r) => {
      if (loc !== "Todas" && r.localidad !== loc) return false;
      if (vig !== "Todas" && r.vigencia !== vig) return false;
      if (mod !== "Todas" && r.modalidadCanon !== mod) return false;
      if (soloConValor && !r.tieneValor) return false;
      if (q) {
        const hay =
          r.contratista.toLowerCase().includes(q) ||
          r.objeto.toLowerCase().includes(q) ||
          r.numeroContrato.toLowerCase().includes(q) ||
          r.documento.includes(q) ||
          (r.supervisor && r.supervisor.toLowerCase().includes(q));
        if (!hay) return false;
      }
      return true;
    });
    out.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "valor") cmp = (a.valorTotal ?? -1) - (b.valorTotal ?? -1);
      else if (sortKey === "vigencia") cmp = a.vigencia - b.vigencia;
      else if (sortKey === "contratista") cmp = a.contratista.localeCompare(b.contratista, "es");
      else if (sortKey === "fecha")
        cmp = (a.fechaInicio ?? "").localeCompare(b.fechaInicio ?? "");
      return sortDir === "asc" ? cmp : -cmp;
    });
    return out;
  }, [rows, texto, loc, vig, mod, soloConValor, sortKey, sortDir]);

  const totalValor = useMemo(
    () => filtrados.reduce((a, r) => a + (r.valorTotal ?? 0), 0),
    [filtrados],
  );

  const pageRows = filtrados.slice(page * PAGE, page * PAGE + PAGE);
  const totalPages = Math.ceil(filtrados.length / PAGE);

  function limpiar() {
    setTexto("");
    setLoc("Todas");
    setVig("Todas");
    setMod("Todas");
    setSoloConValor(false);
    setPage(0);
  }

  function exportarCSV() {
    const cols = [
      "localidad", "vigencia", "numeroContrato", "numeroProceso", "contratista",
      "documento", "modalidad", "objeto", "supervisor", "valorTotal",
      "fechaInicio", "fechaTerminacion", "link",
    ];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [
      cols.join(","),
      ...filtrados.map((r) => cols.map((c) => esc((r as unknown as Record<string, unknown>)[c])).join(",")),
    ].join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `veeduria_contratos_${filtrados.length}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <SectionTitle
        index="05"
        title="Explorador de contratos"
        lead={`Busque, filtre y ordene los ${fmtInt(meta.totalContratos)} contratos. Cada registro enlaza a su expediente en SECOP.`}
      />

      {/* filtros */}
      <div className="card p-3 sm:p-4 mb-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            className={`${inputCls} flex-1 min-w-[200px]`}
            placeholder="Buscar contratista, objeto, n.º de contrato o documento…"
            aria-label="Buscar contratos por contratista, objeto, número de contrato o documento"
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setPage(0);
            }}
          />
          <select
            className={inputCls}
            aria-label="Filtrar por localidad"
            value={loc}
            onChange={(e) => {
              setLoc(e.target.value as Localidad | "Todas");
              setPage(0);
            }}
          >
            <option value="Todas">Toda localidad</option>
            <option value="Tunjuelito">Tunjuelito</option>
            <option value="Kennedy">Kennedy</option>
          </select>
          <select
            className={inputCls}
            aria-label="Filtrar por vigencia"
            value={String(vig)}
            onChange={(e) => {
              setVig(e.target.value === "Todas" ? "Todas" : Number(e.target.value));
              setPage(0);
            }}
          >
            <option value="Todas">Toda vigencia</option>
            {meta.vigencias.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
          <select
            className={inputCls}
            aria-label="Filtrar por modalidad"
            value={mod}
            onChange={(e) => {
              setMod(e.target.value);
              setPage(0);
            }}
          >
            <option value="Todas">Toda modalidad</option>
            {modalidades.map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-[12.5px] text-paper-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={soloConValor}
                onChange={(e) => {
                  setSoloConValor(e.target.checked);
                  setPage(0);
                }}
                className="accent-[var(--color-gold)]"
              />
              Solo con valor declarado
            </label>
            <span className="text-[12px] text-muted">
              Ordenar:{" "}
              <select
                className="bg-transparent text-paper-2 outline-none"
                aria-label="Ordenar por"
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value as SortKey)}
              >
                <option value="valor">Valor</option>
                <option value="fecha">Fecha de inicio</option>
                <option value="contratista">Contratista</option>
                <option value="vigencia">Vigencia</option>
              </select>
              <button
                type="button"
                className="ml-1 num text-gold px-2 py-1"
                onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                aria-label={sortDir === "asc" ? "Orden ascendente; cambiar a descendente" : "Orden descendente; cambiar a ascendente"}
                title="Invertir orden"
              >
                {sortDir === "asc" ? "↑" : "↓"}
              </button>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={limpiar} className="text-[12px] text-muted hover:text-paper-2">
              Limpiar
            </button>
            <button
              type="button"
              onClick={exportarCSV}
              disabled={!filtrados.length}
              className="rounded border border-line px-3 py-1.5 text-[12px] text-paper-2 hover:border-line-2 disabled:opacity-40"
            >
              ↓ CSV
            </button>
          </div>
        </div>
      </div>

      {/* resumen */}
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[13px] text-paper-2">
          <strong className="num text-paper">{fmtInt(filtrados.length)}</strong> contratos
          {filtrados.length !== meta.totalContratos && (
            <span className="text-muted"> de {fmtInt(meta.totalContratos)}</span>
          )}
        </p>
        <p className="text-[13px] text-muted">
          Suma: <span className="num text-paper-2">{fmtMillones(totalValor)}</span>
        </p>
      </div>

      {/* estados */}
      {err && <p className="text-sm text-[var(--color-alert)]">Error al cargar: {err}</p>}
      {!rows && !err && (
        <div className="card grid place-items-center py-20 text-muted animate-pulse eyebrow">
          Cargando {fmtInt(meta.totalContratos)} registros…
        </div>
      )}

      {/* lista */}
      {rows && (
        <div className="card-flush divide-y divide-line">
          {pageRows.map((r, i) => (
            <LedgerRow
              key={r.id}
              r={r}
              n={page * PAGE + i + 1}
              abierto={expandido === r.id}
              onToggle={() => setExpandido((p) => (p === r.id ? null : r.id))}
            />
          ))}
          {pageRows.length === 0 && (
            <div className="grid place-items-center py-16 text-muted">
              Ningún contrato coincide con los filtros.
            </div>
          )}
        </div>
      )}

      {/* paginación */}
      {rows && totalPages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="rounded border border-line px-3 py-1.5 text-[13px] text-paper-2 disabled:opacity-30 hover:border-line-2"
          >
            ← Anterior
          </button>
          <span className="num text-[12.5px] text-muted">
            {page + 1} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="rounded border border-line px-3 py-1.5 text-[13px] text-paper-2 disabled:opacity-30 hover:border-line-2"
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}

function LedgerRow({
  r,
  n,
  abierto,
  onToggle,
}: {
  r: Contract;
  n: number;
  abierto: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="px-4 sm:px-5 py-4 hover:bg-ink-850/40 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px]">
            <span className="num text-muted-2">{String(n).padStart(4, "0")}</span>
            <LocBadge localidad={r.localidad} />
            <span className="num text-muted">{r.numeroContrato || r.numeroProceso}</span>
            <span className="num text-muted-2">· {r.vigencia}</span>
            {r.fechaInicio && <span className="num text-muted-2">· {fmtFecha(r.fechaInicio)}</span>}
          </div>
          <h4 className="mt-1.5 text-[14.5px] text-paper font-medium leading-snug">
            {tituloCaso(r.contratista)}
            {r.documento && <span className="num text-[12px] text-muted ml-2">doc. {r.documento}</span>}
          </h4>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={abierto}
            className={`mt-1 block w-full text-left text-[13px] leading-relaxed text-paper-2/90 ${
              abierto ? "" : "line-clamp-2"
            } cursor-pointer`}
            title={abierto ? "Contraer" : "Ver objeto completo"}
          >
            {r.objeto || "—"}
          </button>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-muted">
            <span>{tituloModalidad(r.modalidadCanon)}</span>
            {r.supervisor && <span>· Supervisa: {tituloCaso(r.supervisor)}</span>}
            {r.link && (
              <a
                href={r.link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gold hover:underline underline-offset-2"
              >
                Ver en SECOP ↗
              </a>
            )}
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="num text-[15px] text-paper">{fmtMillones(r.valorTotal)}</div>
          <div className="num text-[11px] text-muted-2">{r.tieneValor ? fmtCOP(r.valorTotal) : "sin valor"}</div>
        </div>
      </div>
    </div>
  );
}
