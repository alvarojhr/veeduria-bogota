import { useEffect, useState } from "react";
import { loadMeta } from "./lib/data";
import type { Meta, Localidad } from "./lib/types";
import { Sidebar, MobileNav, BrandMark, type ViewId } from "./components/Nav";
import { Panorama } from "./views/Panorama";
import { Comparativo } from "./views/Comparativo";
import { Contratistas } from "./views/Contratistas";
import { Supervision } from "./views/Supervision";
import { Explorador } from "./views/Explorador";
import { Acerca } from "./views/Acerca";

export interface ExplorerFilter {
  texto?: string;
  localidad?: Localidad | "Todas";
  vigencia?: number | "Todas";
}

export function App() {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<ViewId>("panorama");
  const [explorerFilter, setExplorerFilter] = useState<ExplorerFilter>({});

  useEffect(() => {
    loadMeta()
      .then(setMeta)
      .catch((e) => setError(String(e?.message ?? e)));
  }, []);

  function irAExplorador(f: ExplorerFilter) {
    setExplorerFilter(f);
    setView("explorador");
    window.scrollTo({ top: 0 });
  }

  function navegar(v: ViewId) {
    setView(v);
    window.scrollTo({ top: 0 });
  }

  if (error) {
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div className="max-w-md">
          <BrandMark size={44} />
          <h1 className="font-display mt-4 text-xl text-paper">No se pudieron cargar los datos</h1>
          <p className="mt-2 text-sm text-muted">{error}</p>
        </div>
      </div>
    );
  }

  if (!meta) {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="flex flex-col items-center gap-3 animate-pulse">
          <BrandMark size={40} />
          <p className="eyebrow">Cargando expediente…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Sidebar view={view} setView={navegar} generadoEn={meta.generadoEn} />
      <MobileNav view={view} setView={navegar} />
      <main className="lg:ml-[252px] px-4 sm:px-7 lg:px-10 py-7 lg:py-10 max-w-[1180px]">
        {view === "panorama" && <Panorama meta={meta} irAExplorador={irAExplorador} />}
        {view === "comparativo" && <Comparativo meta={meta} />}
        {view === "contratistas" && (
          <Contratistas meta={meta} irAExplorador={irAExplorador} />
        )}
        {view === "supervision" && <Supervision meta={meta} irAExplorador={irAExplorador} />}
        {view === "explorador" && (
          <Explorador meta={meta} initialFilter={explorerFilter} />
        )}
        {view === "acerca" && <Acerca meta={meta} />}
        <Footer />
      </main>
    </div>
  );
}

function Footer() {
  return (
    <footer className="hairline mt-16 pt-6 pb-4 text-[11.5px] text-muted-2 leading-relaxed">
      <p>
        Plataforma ciudadana de análisis de contratación pública. Datos provenientes de
        respuestas a derechos de petición y del SECOP (Sistema Electrónico para la Contratación
        Pública). Este sitio reproduce información pública con fines de control social (Ley 1757
        de 2015) y no constituye una imputación de irregularidad alguna. El tratamiento de datos
        personales se rige por la Ley 1581 de 2012.
      </p>
      <p className="mt-2">
        Código abierto · Sin ánimo de lucro · Hecho para la veeduría ciudadana de Bogotá.
      </p>
    </footer>
  );
}
