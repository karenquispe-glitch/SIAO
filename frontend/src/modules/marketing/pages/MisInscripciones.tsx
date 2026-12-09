import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { useSession } from '../../../core/session/SessionContext';
import { Loading } from '../../../shared/components/Loading';
import { ErrorMessage } from '../../../shared/components/ErrorMessage';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { getMisInscripciones } from '../services/marketing.service';
import { solicitarCredenciales } from '../services/credenciales.service';
import type { InscripcionResumen, OrigenRegistro } from '../../../shared/types/database';
import '../marketing.css';

export default function MisInscripciones() {
  const { can } = useSession();
  const [data, setData] = useState<InscripcionResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    getMisInscripciones()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) return <Loading />;

  return (
    <>
      <PageHeader
        title="Mis Inscripciones"
        subtitle="Inscripciones gestionadas por tu usuario, con procedencia, canal, documentación y accesos."
      />

      {can('marketing.inscripciones.registrar') && <div className="mk-toolbar">
        <Link className="btn btn-primary" to="/marketing/registrar-inscripcion">+ Registrar inscripción</Link>
      </div>}

      {error && <ErrorMessage message={error} />}

      <div className="table-wrap">
        <table className="table mk-table">
          <thead>
            <tr>
              <th>Persona</th>
              <th>Programa</th>
              <th>Procedencia</th>
              <th>Canal</th>
              <th>Inscripción</th>
              <th>Documentación</th>
              <th>Pago</th>
              <th>Accesos</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((i) => {
              const origen = (i.origen ?? 'EXTERNA') as OrigenRegistro;
              const puedeSolicitarAcceso =
                origen === 'EXTERNA' &&
                i.estado_credenciales === 'NO_SOLICITADO' &&
                (i.estado_pago === 'COMPLETO' || i.estado_inscripcion === 'INSCRITO');

              return (
                <tr key={`${origen}-${i.id_inscripcion}`}>
                  <td>
                    <strong>{i.estudiante}</strong>
                    {origen === 'PROVISIONAL' && <small className="mk-sub">Registro SIAO provisional</small>}
                  </td>
                  <td>{i.programa}</td>
                  <td>{i.procedencia ?? '-'}</td>
                  <td>{i.canal ?? '-'}</td>
                  <td>{i.fecha_inscripcion}</td>
                  <td><StatusBadge value={i.estado_operativo} /></td>
                  <td><StatusBadge value={i.estado_pago} /></td>
                  <td><StatusBadge value={i.estado_credenciales} /></td>
                  <td>
                    <div className="mk-actions-inline">
                      {can('marketing.documentos.ver') && <Link
                        className="btn"
                        to={`/marketing/documentacion?origen=${origen}&id=${i.id_inscripcion}`}
                      >
                        Ver documentación
                      </Link>}

                      {can('seguimientos.ver') && <Link className="btn" to="/seguimientos">
                        Seguimientos
                      </Link>}

                      {can('credenciales.solicitar') && puedeSolicitarAcceso && (
                        <button
                          className="btn btn-primary"
                          onClick={() => solicitarCredenciales(i.id_inscripcion).then(load).catch((e) => setError(e.message))}
                        >
                          Solicitar accesos
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
