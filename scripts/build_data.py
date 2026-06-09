#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Construye el dataset unificado del dashboard de Veeduria a partir de los
archivos de respuesta (derecho de peticion) de las alcaldias locales de
Tunjuelito y Kennedy (Bogota), descargados de SECOP.

Salida:
  public/data/contracts.json  -> arreglo de contratos normalizados
  public/data/meta.json       -> agregados precalculados + metadatos

Uso:  python scripts/build_data.py
"""
import json
import re
import unicodedata
from datetime import datetime, timedelta
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "source-data"
OUT = ROOT / "public" / "data"
OUT.mkdir(parents=True, exist_ok=True)

EXCEL_EPOCH = datetime(1899, 12, 30)  # Excel serial date origin (con el bug de 1900)


# ----------------------------- helpers -------------------------------------
def clean_str(v):
    if v is None:
        return ""
    s = str(v).replace("\xa0", " ").strip()
    # colapsa espacios multiples
    return " ".join(s.split())


def strip_accents(s):
    return "".join(
        c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn"
    )


def canon(s):
    """Clave canonica para agrupar (mayusculas, sin acentos, sin espacios extra)."""
    return strip_accents(clean_str(s)).upper()


# Tokens "basura" que en la fuente significan "sin dato" para contratista/modalidad.
JUNK = {"TERMINADO", "N/A", "NA", "-", ""}


def es_basura(s):
    return canon(s) in JUNK


def contratista_key(x):
    """Clave de agrupacion de contratista: documento + nombre canonico.
    Evita FUSIONAR personas distintas que comparten un numero de cedula mal
    transcrito en la fuente, y mantiene juntos los contratos de una misma persona.
    """
    doc = (x.get("documento") or "").strip()
    name = canon(x.get("contratista") or "")
    return f"{doc}|{name}" if doc else (name or "SIN DATO")


def to_number(v):
    """Convierte valores monetarios a float, soportando ambos formatos presentes
    en las fuentes:
      - '136,000,000'        (coma = miles)
      - '$ 52.900.000,00\\t'  (punto = miles, coma = decimal, formato colombiano)
      - '$ 104.500.000'      (punto = miles)
      - 1500 / 1500.0        (numerico)
    Detecta el separador decimal por el ultimo separador: si va seguido de 1-2
    digitos es decimal; si va seguido de 3 (o no hay) son todos separadores de miles.
    """
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return float(v)
    neg = "(" in str(v) and ")" in str(v)
    s = re.sub(r"[^\d.,-]", "", str(v))  # conserva digitos, . , -
    if not re.search(r"\d", s):
        return None
    seps = [i for i, ch in enumerate(s) if ch in ".,"]
    if seps:
        last = seps[-1]
        decimals = len(s) - last - 1
        if decimals in (1, 2):  # el ultimo separador es decimal (centavos)
            intpart = s[:last].replace(".", "").replace(",", "")
            s = intpart + "." + s[last + 1 :]
        else:  # todos los separadores son de miles
            s = s.replace(".", "").replace(",", "")
    s = s.lstrip("-") if not neg else s
    try:
        n = float(s.replace("-", "") if neg else s)
        return -abs(n) if neg else n
    except ValueError:
        return None


def to_iso_date(v):
    """Devuelve 'YYYY-MM-DD' a partir de datetime o de un serial de Excel."""
    if v is None or v == "":
        return None
    if isinstance(v, datetime):
        return v.date().isoformat()
    if isinstance(v, (int, float)):
        # rango razonable de seriales (1990..2100 aprox)
        if 30000 < v < 80000:
            try:
                return (EXCEL_EPOCH + timedelta(days=float(v))).date().isoformat()
            except OverflowError:
                return None
        return None
    s = clean_str(v)
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y"):
        try:
            return datetime.strptime(s, fmt).date().isoformat()
        except ValueError:
            continue
    return None


def valid_year(v):
    try:
        y = int(v)
        return y if 2018 <= y <= 2030 else None
    except (TypeError, ValueError):
        return None


# ----------------------------- parsers -------------------------------------
def parse_tunjuelito(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb["Ctos 2023-2026"]
    out = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        vig = valid_year(r[2])
        contrato = clean_str(r[3])
        contratista = clean_str(r[4])
        if es_basura(contratista):  # 'N/A' / 'NA' / '-' = sin dato
            contratista = ""
        if not vig or (not contrato and not contratista):
            continue
        valor_inicial = to_number(r[10])
        valor_adicion = to_number(r[11]) or 0.0
        valor_total = (valor_inicial + valor_adicion) if valor_inicial is not None else None
        out.append(
            {
                "localidad": "Tunjuelito",
                "vigencia": vig,
                "numeroContrato": contrato,
                "numeroProceso": "",
                "contratista": contratista,
                "documento": clean_str(r[5]),
                "modalidad": clean_str(r[6]),
                "modalidadCanon": canon(r[6]),
                "tipoProceso": "",
                "objeto": clean_str(r[7]),
                "plataforma": "SECOP",
                "supervisor": "",
                "plazoMeses": round(float(r[8]), 1) if isinstance(r[8], (int, float)) else None,
                "prorrogaMeses": round(float(r[9]), 1) if isinstance(r[9], (int, float)) else None,
                "valorInicial": valor_inicial,
                "valorAdicion": valor_adicion if valor_inicial is not None else None,
                "valorTotal": valor_total,
                "tieneValor": valor_total is not None and valor_total > 0,
                "fechaFirma": to_iso_date(r[12]),
                "fechaInicio": to_iso_date(r[13]),
                "fechaTerminacion": to_iso_date(r[14]),
                "link": clean_str(r[15]),
            }
        )
    wb.close()
    return out


def parse_kennedy(path):
    wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
    ws = wb["TABLA"]
    out = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        vig = valid_year(r[0])
        contrato = clean_str(r[4])
        contratista = clean_str(r[5])
        modalidad = clean_str(r[2])
        if es_basura(contratista):  # 'N/A' / 'NA' / '-' = sin dato (descarta fila fantasma)
            contratista = ""
        # descarta filas basura (Terminado / N/A) sin contrato ni contratista
        if not vig or (not contrato and not contratista):
            continue
        if es_basura(modalidad) and not contratista:
            continue
        valor_total = to_number(r[13])
        out.append(
            {
                "localidad": "Kennedy",
                "vigencia": vig,
                "numeroContrato": contrato,
                "numeroProceso": clean_str(r[3]),
                "contratista": contratista,
                "documento": clean_str(r[6]),
                "modalidad": clean_str(r[2]),
                "modalidadCanon": canon(r[2]),
                "tipoProceso": clean_str(r[1]),
                "objeto": clean_str(r[9]),
                "plataforma": clean_str(r[7]) or "SECOP II",
                "supervisor": clean_str(r[10]),
                "plazoMeses": None,
                "prorrogaMeses": None,
                "valorInicial": None,
                "valorAdicion": None,
                "valorTotal": valor_total,
                "tieneValor": valor_total is not None and valor_total > 0,
                "fechaFirma": None,
                "fechaInicio": to_iso_date(r[11]),
                "fechaTerminacion": to_iso_date(r[12]),
                "tiempoAdicion": clean_str(r[14]),
                "link": clean_str(r[8]),
            }
        )
    wb.close()
    return out


# ----------------------------- aggregates ----------------------------------
def aggregate(rows):
    from collections import defaultdict

    def kpis(subset):
        valores = [x["valorTotal"] for x in subset if x["tieneValor"]]
        return {
            "contratos": len(subset),
            "valorTotal": sum(valores),
            "conValor": len(valores),
            "sinValor": len(subset) - len(valores),
            "valorPromedio": (sum(valores) / len(valores)) if valores else 0,
            "contratistasUnicos": len(
                {contratista_key(x) for x in subset}
            ),
        }

    def group_count_value(subset, key):
        g = defaultdict(lambda: {"contratos": 0, "valor": 0.0})
        for x in subset:
            k = x[key] if x[key] not in (None, "") else "Sin dato"
            g[k]["contratos"] += 1
            if x["tieneValor"]:
                g[k]["valor"] += x["valorTotal"]
        return [
            {"clave": k, "contratos": v["contratos"], "valor": v["valor"]}
            for k, v in sorted(g.items(), key=lambda i: -i[1]["contratos"])
        ]

    def por_anio(subset):
        g = defaultdict(lambda: {"contratos": 0, "valor": 0.0})
        for x in subset:
            g[x["vigencia"]]["contratos"] += 1
            if x["tieneValor"]:
                g[x["vigencia"]]["valor"] += x["valorTotal"]
        return [
            {"anio": k, "contratos": v["contratos"], "valor": v["valor"]}
            for k, v in sorted(g.items())
        ]

    def por_mes(subset):
        g = defaultdict(lambda: {"contratos": 0, "valor": 0.0})
        for x in subset:
            f = x.get("fechaInicio")
            if not f:
                continue
            ym = f[:7]
            g[ym]["contratos"] += 1
            if x["tieneValor"]:
                g[ym]["valor"] += x["valorTotal"]
        return [
            {"mes": k, "contratos": v["contratos"], "valor": v["valor"]}
            for k, v in sorted(g.items())
        ]

    def top_contratistas(subset, n=25):
        g = defaultdict(
            lambda: {"contratos": 0, "valor": 0.0, "nombre": "", "documento": ""}
        )
        for x in subset:
            key = contratista_key(x)
            g[key]["contratos"] += 1
            g[key]["nombre"] = x["contratista"]
            g[key]["documento"] = x["documento"]
            if x["tieneValor"]:
                g[key]["valor"] += x["valorTotal"]
        ordered = sorted(g.values(), key=lambda v: (-v["contratos"], -v["valor"]))
        return ordered[:n]

    def top_por_valor(subset, n=25):
        g = defaultdict(
            lambda: {"contratos": 0, "valor": 0.0, "nombre": "", "documento": ""}
        )
        for x in subset:
            key = contratista_key(x)
            g[key]["contratos"] += 1
            g[key]["nombre"] = x["contratista"]
            g[key]["documento"] = x["documento"]
            if x["tieneValor"]:
                g[key]["valor"] += x["valorTotal"]
        return sorted(g.values(), key=lambda v: -v["valor"])[:n]

    def histograma(subset):
        # rangos de valor (COP) relevantes para contratacion local
        bordes = [0, 20e6, 50e6, 100e6, 200e6, 500e6, 1e9, float("inf")]
        etiquetas = [
            "< $20M", "$20–50M", "$50–100M", "$100–200M",
            "$200–500M", "$500M–1.000M", "> $1.000M",
        ]
        cuentas = [0] * len(etiquetas)
        for x in subset:
            if not x["tieneValor"]:
                continue
            v = x["valorTotal"]
            for i in range(len(etiquetas)):
                if bordes[i] <= v < bordes[i + 1]:
                    cuentas[i] += 1
                    break
        return [{"rango": etiquetas[i], "contratos": cuentas[i]} for i in range(len(etiquetas))]

    def concentracion(subset):
        """Reparto de contratos entre el top de contratistas (indicador de veeduria)."""
        from collections import Counter as C

        c = C(contratista_key(x) for x in subset)
        total = sum(c.values())
        top = c.most_common()
        top10 = sum(v for _, v in top[:10])
        return {
            "totalContratos": total,
            "contratistasUnicos": len(c),
            "top10Contratos": top10,
            "top10Pct": (top10 / total * 100) if total else 0,
        }

    localidades = {}
    for loc in ("Tunjuelito", "Kennedy"):
        sub = [x for x in rows if x["localidad"] == loc]
        localidades[loc] = {
            "kpis": kpis(sub),
            "porAnio": por_anio(sub),
            "porModalidad": group_count_value(sub, "modalidadCanon"),
            "porMes": por_mes(sub),
            "histograma": histograma(sub),
            "topContratistasPorContratos": top_contratistas(sub),
            "topContratistasPorValor": top_por_valor(sub),
            "concentracion": concentracion(sub),
            "supervisores": group_count_value(sub, "supervisor")
            if loc == "Kennedy"
            else [],
        }

    return {
        "global": {
            "kpis": kpis(rows),
            "porAnio": por_anio(rows),
            "porModalidad": group_count_value(rows, "modalidadCanon"),
            "porLocalidad": group_count_value(rows, "localidad"),
            "porMes": por_mes(rows),
            "histograma": histograma(rows),
            "topContratistasPorContratos": top_contratistas(rows, 30),
            "topContratistasPorValor": top_por_valor(rows, 30),
            "concentracion": concentracion(rows),
        },
        "localidades": localidades,
    }


# ----------------------------- main ----------------------------------------
def main():
    tun = parse_tunjuelito(SRC / "tunjuelito_AN1.xlsx")
    ken = parse_kennedy(SRC / "kennedy_anexo1.xlsx")
    rows = tun + ken
    # id estable para el front
    for i, x in enumerate(rows):
        x["id"] = i

    agg = aggregate(rows)

    fechas = [x["fechaInicio"] for x in rows if x.get("fechaInicio")]
    meta = {
        "generadoEn": datetime.now().isoformat(timespec="seconds"),
        "totalContratos": len(rows),
        "rangoFechas": {"min": min(fechas) if fechas else None, "max": max(fechas) if fechas else None},
        "localidades": ["Tunjuelito", "Kennedy"],
        "vigencias": sorted({x["vigencia"] for x in rows}),
        "fuentes": [
            {
                "localidad": "Tunjuelito",
                "archivo": "20265620094431 AN 1.xlsx",
                "registros": len(tun),
            },
            {
                "localidad": "Kennedy",
                "archivo": "Anexo 1. Respuesta No. 1.xlsx",
                "registros": len(ken),
            },
        ],
        "agregados": agg,
    }

    (OUT / "contracts.json").write_text(
        json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8"
    )
    (OUT / "meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(f"Tunjuelito: {len(tun)} contratos")
    print(f"Kennedy:    {len(ken)} contratos")
    print(f"TOTAL:      {len(rows)} contratos")
    print(f"Global valor (con valor): ${agg['global']['kpis']['valorTotal']:,.0f} COP")
    print(f"Sin valor declarado:      {agg['global']['kpis']['sinValor']}")
    print(f"contracts.json: {(OUT / 'contracts.json').stat().st_size/1e6:.2f} MB")


if __name__ == "__main__":
    main()
