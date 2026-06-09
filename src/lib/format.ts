// Formateo con convenciones colombianas (es-CO): miles con punto, decimales con coma.

const nfInt = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });

/** Entero con separador de miles: 5546 -> "5.546" */
export function fmtInt(n: number | null | undefined): string {
  if (n == null || !isFinite(n)) return "—";
  return nfInt.format(n);
}

/** Valor en pesos exactos: 136000000 -> "$136.000.000" */
export function fmtCOP(n: number | null | undefined): string {
  if (n == null || !isFinite(n)) return "—";
  return "$" + nfInt.format(Math.round(n));
}

/**
 * Compacto en millones de pesos (unidad natural en contratación):
 *   382828890899 -> "$382.829 M"   ·   150080000 -> "$150 M"
 * Para montos >= un billón usa "B" (billones, 10^12).
 */
export function fmtMillones(n: number | null | undefined): string {
  if (n == null || !isFinite(n)) return "—";
  if (Math.abs(n) >= 1e12) return "$" + nf1.format(n / 1e12) + " B";
  return "$" + nfInt.format(Math.round(n / 1e6)) + " M";
}

/** Igual que fmtMillones pero sin símbolo, para ejes/etiquetas compactas. */
export function fmtMillonesCorto(n: number): string {
  if (Math.abs(n) >= 1e12) return nf1.format(n / 1e12) + "B";
  if (Math.abs(n) >= 1e9) return nf1.format(n / 1e9) + "mil M";
  return nfInt.format(Math.round(n / 1e6)) + "M";
}

export function fmtPct(n: number | null | undefined, decimals = 1): string {
  if (n == null || !isFinite(n)) return "—";
  return new Intl.NumberFormat("es-CO", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n) + " %";
}

export function fmtNum1(n: number | null | undefined): string {
  if (n == null || !isFinite(n)) return "—";
  return nf1.format(n);
}

const MESES = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic",
];

/** "2023-01-23" -> "23 ene 2023" */
export function fmtFecha(iso: string | null | undefined): string {
  if (!iso) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  const [, y, mo, d] = m;
  return `${parseInt(d, 10)} ${MESES[parseInt(mo, 10) - 1]} ${y}`;
}

/** "2023-01" -> "ene 23" */
export function fmtMes(ym: string): string {
  const m = /^(\d{4})-(\d{2})/.exec(ym);
  if (!m) return ym;
  const [, y, mo] = m;
  return `${MESES[parseInt(mo, 10) - 1]} ${y.slice(2)}`;
}

/** Nombre propio en formato legible (los datos vienen en MAYÚSCULAS mixtas). */
export function tituloCaso(s: string): string {
  if (!s) return "—";
  const menores = new Set(["de", "del", "la", "las", "los", "y", "e", "en", "el"]);
  return s
    .toLowerCase()
    .split(/\s+/)
    .map((w, i) =>
      i > 0 && menores.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1),
    )
    .join(" ");
}
