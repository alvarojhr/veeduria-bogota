import type { ReactNode } from "react";
import type { Meta } from "../lib/types";
import { Card, SectionTitle } from "../components/ui";
import { fmtInt, fmtMillones, fmtCOP } from "../lib/format";

export function Acerca({ meta }: { meta: Meta }) {
  const k = meta.agregados.global.kpis;
  return (
    <div className="max-w-3xl">
      <SectionTitle
        index="06"
        title="Fuentes y metodología"
        lead="Transparencia sobre el origen de los datos y cómo se procesaron. El control social también exige rendir cuentas del método."
      />

      <Bloque titulo="¿Qué es esta plataforma?">
        <p>
          Una herramienta ciudadana, sin ánimo de lucro, para visualizar y analizar la
          contratación pública de las alcaldías locales de <strong className="text-paper">Tunjuelito</strong>{" "}
          y <strong className="text-paper">Kennedy</strong> en Bogotá, durante las vigencias 2023 a 2026.
          Reúne <strong className="num text-paper">{fmtInt(meta.totalContratos)}</strong> contratos por un
          valor de <strong className="num text-paper">{fmtMillones(k.valorTotal)}</strong> ({fmtCOP(k.valorTotal)}).
        </p>
      </Bloque>

      <Bloque titulo="Fuentes">
        <ul className="flex flex-col gap-2">
          {meta.fuentes.map((f) => (
            <li key={f.archivo} className="flex items-baseline justify-between gap-4 rule-dotted pb-2">
              <span>
                <span className="text-paper">{f.localidad}</span> — respuesta a derecho de petición
                <span className="block text-[12px] text-muted num">{f.archivo}</span>
              </span>
              <span className="num text-paper-2 shrink-0">{fmtInt(f.registros)} reg.</span>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          La información proviene de respuestas oficiales a solicitudes de información y del SECOP
          (Sistema Electrónico para la Contratación Pública), de acceso público. Cada contrato
          enlaza a su expediente en SECOP cuando la fuente lo incluye.
        </p>
      </Bloque>

      <Bloque titulo="Cómo se procesaron los datos">
        <ul className="flex flex-col gap-2.5 list-disc pl-5 marker:text-muted-2">
          <li>
            <strong className="text-paper-2">Valores monetarios.</strong> Las fuentes mezclan
            formatos (<span className="num">136,000,000</span> y{" "}
            <span className="num">$ 52.900.000,00</span>). Se normalizaron todos a pesos colombianos
            detectando el separador decimal, lo que permitió recuperar{" "}
            <strong className="text-paper-2">688 valores</strong> de Kennedy que figuraban como texto.
          </li>
          <li>
            <strong className="text-paper-2">Fechas.</strong> Se unificaron a formato ISO; las de
            Kennedy venían como número de serie de Excel y se convirtieron a calendario.
          </li>
          <li>
            <strong className="text-paper-2">Contratistas.</strong> Se agrupan por número de
            identificación <em>y</em> nombre, para no fusionar a personas distintas cuando la
            fuente repite una misma cédula por error de transcripción. Los nombres se muestran
            tal como aparecen en la fuente.
          </li>
          <li>
            <strong className="text-paper-2">Posibles duplicados.</strong> La fuente contiene unos
            pocos registros repetidos (p. ej. 2 números de contrato duplicados en Tunjuelito); se
            conservan tal cual para fidelidad con el documento original. Verifique siempre el
            expediente en SECOP antes de concluir.
          </li>
          <li>
            <strong className="text-paper-2">Depuración.</strong> Se descartaron filas de control
            sin contrato ni contratista. El número de registros sin valor declarado en toda la
            base es de <strong className="num text-paper-2">{fmtInt(k.sinValor)}</strong>.
          </li>
        </ul>
      </Bloque>

      <Bloque titulo="Advertencias">
        <p>
          Esta plataforma reproduce información pública con fines de <strong className="text-paper">control social</strong>{" "}
          (art. 270 de la Constitución y Ley 1757 de 2015). Los indicadores de concentración u otros
          análisis <strong className="text-paper">no constituyen una imputación de irregularidad</strong>{" "}
          contra ninguna persona o entidad. Pueden existir errores u omisiones derivados de las fuentes;
          ante cualquier discrepancia, prevalece la información oficial del SECOP y de las entidades.
        </p>
      </Bloque>

      <Bloque titulo="Datos personales (habeas data)">
        <p>
          Los números de identificación que aparecen provienen de información contractual de
          carácter público. Su tratamiento se rige por la{" "}
          <strong className="text-paper">Ley 1581 de 2012</strong> (protección de datos personales).
          Cualquier titular puede solicitar la consulta, rectificación o supresión de sus datos
          escribiendo a <span className="text-paper-2">alvarojhr96@gmail.com</span>; se atenderá la
          solicitud conforme a la ley.
        </p>
      </Bloque>

      <Bloque titulo="Datos abiertos">
        <p>
          El código y los datos procesados son abiertos. Puede descargar cualquier subconjunto desde
          el <span className="text-paper">Explorador</span> en formato CSV. Actualizado el{" "}
          <span className="num text-paper-2">{meta.generadoEn.slice(0, 10)}</span>.
        </p>
      </Bloque>
    </div>
  );
}

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Card className="mb-3 px-5 py-5">
      <h3 className="font-display text-[18px] font-semibold text-paper mb-2.5">{titulo}</h3>
      <div className="text-[14px] leading-relaxed text-paper-2/90 space-y-2">{children}</div>
    </Card>
  );
}
