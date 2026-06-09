# Veeduría Ciudadana · Contratación local de Tunjuelito y Kennedy

Plataforma ciudadana, abierta y sin ánimo de lucro, para **analizar la contratación pública**
de las alcaldías locales de **Tunjuelito** y **Kennedy** (Bogotá), vigencias **2023–2026**.

> 5.545 contratos · $382.829 millones · datos abiertos de SECOP.

La herramienta organiza, normaliza y visualiza información pública (respuestas a derechos de
petición y SECOP) con fines de **control social** (art. 270 de la Constitución; Ley 1757 de
2015). Ningún indicador constituye, por sí mismo, una imputación de irregularidad.

## Secciones

- **Panorama** — visión general: contratos y valor por vigencia, modalidad, ritmo temporal y
  distribución por tamaño.
- **Comparativo** — Tunjuelito frente a Kennedy, indicador por indicador.
- **Contratistas** — quién recibe los contratos y concentración (top 10).
- **Supervisión** — carga de supervisión en Kennedy.
- **Explorador** — los 5.545 contratos con búsqueda, filtros, orden, enlace a SECOP y
  exportación a CSV.
- **Acerca** — fuentes y metodología.

## Datos

Fuentes (en `source-data/`):

| Localidad  | Archivo original                     | Registros |
| ---------- | ------------------------------------ | --------- |
| Tunjuelito | `20265620094431 AN 1.xlsx`           | 1.928     |
| Kennedy    | `Anexo 1. Respuesta No. 1.xlsx`      | 3.617     |

El script `scripts/build_data.py` normaliza ambas fuentes a un esquema único y genera
`public/data/contracts.json` y `public/data/meta.json` (agregados precalculados).

Decisiones de limpieza relevantes:

- **Valores monetarios** en formatos mixtos (`136,000,000` y `$ 52.900.000,00`) se normalizan
  detectando el separador decimal; así se recuperan 688 valores de Kennedy que venían como texto.
- **Fechas** unificadas a ISO; las de Kennedy venían como número de serie de Excel.
- **Contratistas** agrupados por número de identificación para medir concentración.

## Desarrollo

Requisitos: Node 20+, Python 3.10+ (solo para regenerar datos).

```bash
npm install
python scripts/build_data.py   # regenera public/data/*.json desde source-data/
npm run dev                    # servidor de desarrollo
npm run build                  # build de producción -> dist/
```

Stack: Vite + React + TypeScript + Tailwind CSS v4. Gráficos en SVG propio (sin dependencias
de visualización). Sin backend: es un sitio estático que carga los datos como JSON.

## Despliegue

Contenedor estático (nginx) desplegado en **Google Cloud Run**:

```bash
gcloud run deploy veeduria --source . --region us-central1 --allow-unauthenticated
```

## Licencia y uso

Información pública reproducida con fines de veeduría ciudadana. El código es abierto.
Ante cualquier discrepancia, prevalece la información oficial del SECOP y de las entidades.
