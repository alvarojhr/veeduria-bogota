export type Localidad = "Tunjuelito" | "Kennedy";

export interface Contract {
  id: number;
  localidad: Localidad;
  vigencia: number;
  numeroContrato: string;
  numeroProceso: string;
  contratista: string;
  documento: string;
  modalidad: string;
  modalidadCanon: string;
  tipoProceso: string;
  objeto: string;
  plataforma: string;
  supervisor: string;
  plazoMeses: number | null;
  prorrogaMeses: number | null;
  valorInicial: number | null;
  valorAdicion: number | null;
  valorTotal: number | null;
  tieneValor: boolean;
  fechaFirma: string | null;
  fechaInicio: string | null;
  fechaTerminacion: string | null;
  tiempoAdicion?: string;
  link: string;
}

export interface Kpis {
  contratos: number;
  valorTotal: number;
  conValor: number;
  sinValor: number;
  valorPromedio: number;
  contratistasUnicos: number;
}

export interface CountValue {
  clave: string;
  contratos: number;
  valor: number;
}

export interface YearAgg {
  anio: number;
  contratos: number;
  valor: number;
}

export interface MonthAgg {
  mes: string;
  contratos: number;
  valor: number;
}

export interface HistBin {
  rango: string;
  contratos: number;
}

export interface ContratistaAgg {
  nombre: string;
  documento: string;
  contratos: number;
  valor: number;
}

export interface Concentracion {
  totalContratos: number;
  contratistasUnicos: number;
  top10Contratos: number;
  top10Pct: number;
}

export interface LocalidadAgg {
  kpis: Kpis;
  porAnio: YearAgg[];
  porModalidad: CountValue[];
  porMes: MonthAgg[];
  histograma: HistBin[];
  topContratistasPorContratos: ContratistaAgg[];
  topContratistasPorValor: ContratistaAgg[];
  concentracion: Concentracion;
  supervisores: CountValue[];
}

export interface GlobalAgg {
  kpis: Kpis;
  porAnio: YearAgg[];
  porModalidad: CountValue[];
  porLocalidad: CountValue[];
  porMes: MonthAgg[];
  histograma: HistBin[];
  topContratistasPorContratos: ContratistaAgg[];
  topContratistasPorValor: ContratistaAgg[];
  concentracion: Concentracion;
}

export interface Fuente {
  localidad: Localidad;
  archivo: string;
  registros: number;
}

export interface Meta {
  generadoEn: string;
  totalContratos: number;
  rangoFechas: { min: string | null; max: string | null };
  localidades: Localidad[];
  vigencias: number[];
  fuentes: Fuente[];
  agregados: {
    global: GlobalAgg;
    localidades: Record<Localidad, LocalidadAgg>;
  };
}
