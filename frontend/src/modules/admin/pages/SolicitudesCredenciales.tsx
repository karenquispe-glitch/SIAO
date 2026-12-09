import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { Loading } from '../../../shared/components/Loading';
import { ErrorMessage } from '../../../shared/components/ErrorMessage';
import { useSession } from '../../../core/session/SessionContext';
import { getSolicitudes, marcarEnviada, rechazarSolicitudCredencial } from '../services/admin.service';
import type { SolicitudCredencial } from '../../../shared/types/database';

export default function SolicitudesCredenciales() {
  const { can } = useSession();
  const [rows, setRows] = useState<SolicitudCredencial[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<number | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true); setError('');
    getSolicitudes().then(setRows).catch(e => setError(e.message)).finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  const enviar = async (id:number) => {
    setSaving(id); setError('');
    try { await marcarEnviada(id); load(); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo actualizar la solicitud.'); }
    finally { setSaving(null); }
  };

  const rechazar = async (id:number) => {
    const motivo = window.prompt('Indica por qué se rechaza la solicitud. Marketing verá este motivo y podrá volver a solicitar:');
    if (!motivo?.trim()) return;
    setSaving(id); setError('');
    try { await rechazarSolicitudCredencial(id, motivo.trim()); load(); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo rechazar la solicitud.'); }
    finally { setSaving(null); }
  };

  if (loading) return <Loading />;

  return <>
    <PageHeader title="Solicitudes de credenciales" subtitle="Las solicitudes llegan sin bloqueo previo. Administrador o Sistemas decide enviarlas o rechazarlas indicando el motivo." />
    {error && <ErrorMessage message={error} />}
    <div className="table-wrap"><table className="table">
      <thead><tr><th>Estudiante</th><th>Programa</th><th>Origen</th><th>Documentación</th><th>Pago</th><th>Solicitado por</th><th>Fecha</th><th>Estado</th><th>Resultado</th><th>Acción</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.id_solicitud}>
        <td><strong>{r.estudiante}</strong></td><td>{r.programa}</td><td>{r.origen ?? 'EXTERNA'}</td>
        <td><StatusBadge value={r.estado_documental ?? 'NO_DISPONIBLE'} /></td><td><StatusBadge value={r.estado_pago ?? 'NO_DISPONIBLE'} /></td>
        <td>{r.solicitado_por ?? `Usuario #${r.solicitado_por_usuario_externo}`}</td><td>{new Date(r.fecha_solicitud).toLocaleString('es-BO')}</td>
        <td><StatusBadge value={r.estado} /></td>
        <td>{r.estado.toUpperCase()==='RECHAZADA' ? <><strong>Motivo:</strong> {r.motivo_rechazo ?? r.observacion ?? '—'}</> : r.estado.toUpperCase()==='ENVIADO' ? `Enviado${r.atendido_por ? ` por ${r.atendido_por}` : ''}` : '—'}</td>
        <td>{can('credenciales.enviar') && r.estado.toUpperCase() === 'PENDIENTE' && <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
          <button className="btn btn-accent" disabled={saving === r.id_solicitud} onClick={() => enviar(r.id_solicitud)}>Marcar enviados</button>
          <button className="btn" disabled={saving === r.id_solicitud} onClick={() => rechazar(r.id_solicitud)}>Rechazar</button>
        </div>}</td>
      </tr>)}</tbody>
    </table></div>
  </>;
}
