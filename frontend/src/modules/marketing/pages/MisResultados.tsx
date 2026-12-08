import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Loading } from '../../../shared/components/Loading';
import { ErrorMessage } from '../../../shared/components/ErrorMessage';
import { getMisInscripciones } from '../services/marketing.service';
import type { InscripcionResumen } from '../../../shared/types/database';
import '../marketing.css';

function upper(value?: string | null) {
  return (value ?? '').trim().toUpperCase();
}

export default function MisResultados() {
  const [data, setData] = useState<InscripcionResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getMisInscripciones()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const resumen = useMemo(() => {
    const total = data.length;
    const completas = data.filter((i) => upper(i.estado_operativo) === 'COMPLETA').length;
    const observadas = data.filter((i) => upper(i.estado_operativo) === 'OBSERVADA').length;
    const revision = data.filter((i) => upper(i.estado_operativo) === 'EN_REVISION').length;
    const documentacion = data.filter((i) => upper(i.estado_operativo) === 'DOCUMENTACION').length;
    const accesosSolicitados = data.filter((i) => ['PENDIENTE', 'ENVIADO'].includes(upper(i.estado_credenciales))).length;
    const accesosEnviados = data.filter((i) => upper(i.estado_credenciales) === 'ENVIADO').length;
    const porcentaje = total > 0 ? Math.round((completas / total) * 100) : 0;
    return { total, completas, observadas, revision, documentacion, accesosSolicitados, accesosEnviados, porcentaje };
  }, [data]);

  const porPrograma = useMemo(() => {
    const map = new Map<string, { programa: string; gestionadas: number; completas: number; observadas: number; revision: number }>();
    data.forEach((i) => {
      const key = i.programa || 'Sin programa';
      const row = map.get(key) ?? { programa: key, gestionadas: 0, completas: 0, observadas: 0, revision: 0 };
      row.gestionadas += 1;
      if (upper(i.estado_operativo) === 'COMPLETA') row.completas += 1;
      if (upper(i.estado_operativo) === 'OBSERVADA') row.observadas += 1;
      if (upper(i.estado_operativo) === 'EN_REVISION') row.revision += 1;
      map.set(key, row);
    });
    return Array.from(map.values()).sort((a, b) => b.gestionadas - a.gestionadas || a.programa.localeCompare(b.programa));
  }, [data]);

  if (loading) return <Loading />;

  return (
    <>
      <PageHeader
        title="Mis Resultados"
        subtitle="Resumen personal de las inscripciones y expedientes gestionados por tu usuario de Marketing."
      />

      {error && <ErrorMessage message={error} />}

      <section className="mk-home-grid">
        <div className="mk-kpi-card"><span>Gestionadas</span><strong>{resumen.total}</strong><small>Total de inscripciones</small></div>
        <div className="mk-kpi-card mk-kpi-success"><span>Completas</span><strong>{resumen.completas}</strong><small>Expedientes validados</small></div>
        <div className="mk-kpi-card mk-kpi-danger"><span>Observadas</span><strong>{resumen.observadas}</strong><small>Requieren corrección</small></div>
        <div className="mk-kpi-card mk-kpi-info"><span>En revisión</span><strong>{resumen.revision}</strong><small>En Admisiones</small></div>
        <div className="mk-kpi-card mk-kpi-warning"><span>Por completar</span><strong>{resumen.documentacion}</strong><small>Documentación pendiente</small></div>
        <div className="mk-kpi-card mk-kpi-accent"><span>Accesos enviados</span><strong>{resumen.accesosEnviados}</strong><small>{resumen.accesosSolicitados} solicitudes realizadas</small></div>
      </section>

      <section className="mk-home-section mk-progress-card">
        <div>
          <h2>Avance de expedientes</h2>
          <p>Porcentaje de tus inscripciones con expediente documental completo.</p>
        </div>
        <div className="mk-progress-value">{resumen.porcentaje}%</div>
        <div className="mk-progress-track"><span style={{ width: `${resumen.porcentaje}%` }} /></div>
      </section>

      <section className="mk-home-section" style={{ marginTop: 16 }}>
        <div className="mk-home-section-head">
          <div>
            <h2>Resultados por programa</h2>
            <p>Distribución de tus gestiones por programa académico.</p>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table mk-table">
            <thead>
              <tr>
                <th>Programa</th>
                <th>Gestionadas</th>
                <th>Completas</th>
                <th>Observadas</th>
                <th>En revisión</th>
              </tr>
            </thead>
            <tbody>
              {porPrograma.map((r) => (
                <tr key={r.programa}>
                  <td><strong>{r.programa}</strong></td>
                  <td>{r.gestionadas}</td>
                  <td>{r.completas}</td>
                  <td>{r.observadas}</td>
                  <td>{r.revision}</td>
                </tr>
              ))}
              {porPrograma.length === 0 && (
                <tr><td colSpan={5} className="mk-empty-cell">No hay datos para mostrar.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
