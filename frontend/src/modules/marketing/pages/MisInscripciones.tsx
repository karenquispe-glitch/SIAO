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
  const [message, setMessage] = useState('');
  const [solicitando, setSolicitando] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError('');
    getMisInscripciones()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const solicitar = async (origen: OrigenRegistro, id: number) => {
    const key = `${origen}-${id}`;
    setSolicitando(key);
    setError('');
    setMessage('');
    try {
      await solicitarCredenciales(origen, id);
      setMessage('Solicitud de accesos registrada. Documentación, pago y vinculación pueden continuar en paralelo.');
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar la solicitud.');
    } finally {
      setSolicitando(null);
    }
  };

  if (loading) return <Loading />;

  return (
    <>
      <PageHeader
        title="Mis Inscripciones"
        subtitle="Documentación, pago y accesos son procesos paralelos. Puedes solicitar credenciales sin esperar la vinculación institucional."
      />

      {can('marketing.inscripciones.registrar') && <div className="mk-toolbar">
        <Link className="btn btn-primary" to="/marketing/registrar-inscripcion">+ Registrar inscripción</Link>
      </div>}

      {message && <div className="card" style={{ marginBottom: 16 }}>{message}</div>}
      {error && <ErrorMessage message={error} />}

      <div className="table-wrap">
        <table className="table mk-table">
          <thead>
            <tr>
              <th>Persona</th><th>Programa</th><th>Procedencia</th><th>Canal</th><th>Inscripción</th>
              <th>Documentación</th><th>Pago</th><th>Accesos</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {data.map((i) => {
              const origen = (i.origen ?? 'EXTERNA') as OrigenRegistro;
              const estadoCredenciales = String(i.estado_credenciales ?? 'NO_SOLICITADO').toUpperCase();
              const idRegistro = i.id_inscripcion;
              const key = `${origen}-${idRegistro}`;
              const puedeSolicitarAcceso = ['NO_SOLICITADO', 'RECHAZADA'].includes(estadoCredenciales);

              return (
                <tr key={key}>
                  <td>
                    <strong>{i.estudiante}</strong>
                    {origen === 'PROVISIONAL' && <small className="mk-sub">Registro SIAO provisional</small>}
                  </td>
                  <td>{i.programa}</td><td>{i.procedencia ?? '-'}</td><td>{i.canal ?? '-'}</td><td>{i.fecha_inscripcion}</td>
                  <td><StatusBadge value={i.estado_operativo} /></td>
                  <td><StatusBadge value={i.estado_pago} /></td>
                  <td><StatusBadge value={i.estado_credenciales} /></td>
                  <td>
                    <div className="mk-actions-inline">
                      {can('marketing.documentos.ver') && <Link className="btn" to={`/marketing/documentacion?origen=${origen}&id=${i.id_inscripcion}`}>Ver documentación</Link>}
                      {can('seguimientos.ver') && <Link className="btn" to="/seguimientos">Seguimientos</Link>}

                      {can('credenciales.solicitar') && puedeSolicitarAcceso && (
                        <button className="btn btn-primary" disabled={solicitando === key} onClick={() => solicitar(origen, idRegistro)}>
                          {solicitando === key ? 'Solicitando...' : estadoCredenciales === 'RECHAZADA' ? 'Volver a solicitar accesos' : 'Solicitar accesos'}
                        </button>
                      )}

                      {estadoCredenciales === 'PENDIENTE' && <small className="mk-sub">Solicitud pendiente de revisión</small>}
                      {estadoCredenciales === 'ENVIADO' && <small className="mk-sub">Accesos enviados</small>}
                      {estadoCredenciales === 'RECHAZADA' && <small className="mk-sub" style={{ maxWidth: 260 }}><strong>Solicitud rechazada:</strong> {i.motivo_rechazo_credenciales || 'Revisa el caso y vuelve a solicitar.'}</small>}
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
