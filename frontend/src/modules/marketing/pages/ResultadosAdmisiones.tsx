import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Loading } from '../../../shared/components/Loading';
import { ErrorMessage } from '../../../shared/components/ErrorMessage';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { getMisInscripciones } from '../services/marketing.service';
import type { InscripcionResumen, OrigenRegistro } from '../../../shared/types/database';
import '../marketing.css';

function upper(value?: string | null) {
  return (value ?? '').trim().toUpperCase();
}

function resultadoAdmisiones(estado?: string) {
  switch (upper(estado)) {
    case 'COMPLETA': return 'Aprobado';
    case 'OBSERVADA': return 'Requiere corrección';
    case 'EN_REVISION': return 'Pendiente de revisión';
    case 'DOCUMENTACION': return 'Aún no enviado';
    default: return 'Pendiente';
  }
}

export default function ResultadosAdmisiones() {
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

  const filas = useMemo(() => data.filter((i) => {
    const estado = upper(i.estado_operativo);
    return ['EN_REVISION', 'OBSERVADA', 'COMPLETA', 'DOCUMENTACION'].includes(estado);
  }), [data]);

  if (loading) return <Loading />;

  return (
    <>
      <PageHeader
        title="Resultados de Admisiones"
        subtitle="Seguimiento del resultado documental de cada inscripción enviada o preparada para revisión."
      />

      {error && <ErrorMessage message={error} />}

      <div className="mk-results-summary">
        <div><span>En revisión</span><strong>{filas.filter((i) => upper(i.estado_operativo) === 'EN_REVISION').length}</strong></div>
        <div><span>Observadas</span><strong>{filas.filter((i) => upper(i.estado_operativo) === 'OBSERVADA').length}</strong></div>
        <div><span>Completas</span><strong>{filas.filter((i) => upper(i.estado_operativo) === 'COMPLETA').length}</strong></div>
      </div>

      <div className="table-wrap">
        <table className="table mk-table">
          <thead>
            <tr>
              <th>Persona</th>
              <th>Programa</th>
              <th>Fecha</th>
              <th>Estado documental</th>
              <th>Resultado de Admisiones</th>
              <th>Canal</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((i) => {
              const origen = (i.origen ?? 'EXTERNA') as OrigenRegistro;
              return (
                <tr key={`${origen}-${i.id_inscripcion}`}>
                  <td><strong>{i.estudiante}</strong></td>
                  <td>{i.programa}</td>
                  <td>{i.fecha_inscripcion}</td>
                  <td><StatusBadge value={i.estado_operativo} /></td>
                  <td>{resultadoAdmisiones(i.estado_operativo)}</td>
                  <td>{i.canal ?? '-'}</td>
                  <td>
                    <Link
                      className="btn"
                      to={`/marketing/documentacion?origen=${origen}&id=${i.id_inscripcion}`}
                    >
                      {upper(i.estado_operativo) === 'OBSERVADA' ? 'Corregir' : 'Ver documentación'}
                    </Link>
                  </td>
                </tr>
              );
            })}
            {filas.length === 0 && (
              <tr>
                <td colSpan={7} className="mk-empty-cell">Todavía no hay resultados de Admisiones para mostrar.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
