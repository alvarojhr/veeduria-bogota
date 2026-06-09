import type { Contract, Meta } from "./types";

const BASE = import.meta.env.BASE_URL;

let metaCache: Meta | null = null;
let contractsCache: Contract[] | null = null;
let contractsPromise: Promise<Contract[]> | null = null;

export async function loadMeta(): Promise<Meta> {
  if (metaCache) return metaCache;
  const res = await fetch(`${BASE}data/meta.json`);
  if (!res.ok) throw new Error(`No se pudo cargar meta.json (${res.status})`);
  metaCache = (await res.json()) as Meta;
  return metaCache;
}

export async function loadContracts(): Promise<Contract[]> {
  if (contractsCache) return contractsCache;
  if (!contractsPromise) {
    contractsPromise = fetch(`${BASE}data/contracts.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`No se pudo cargar contracts.json (${res.status})`);
        return res.json();
      })
      .then((rows: Contract[]) => {
        contractsCache = rows;
        return rows;
      });
  }
  return contractsPromise;
}

export const LOCALIDAD_COLOR: Record<string, string> = {
  Tunjuelito: "var(--color-tun)",
  Kennedy: "var(--color-ken)",
};

export const LOCALIDAD_HEX: Record<string, string> = {
  Tunjuelito: "#35cdc0",
  Kennedy: "#eaa42e",
};
