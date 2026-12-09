import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { useSession } from '../../../core/session/SessionContext';
import { descargarArchivoDocumento, getDocumentosAdmisiones, verArchivoDocumento, type DocumentoGlobal } from '../services/admisiones.service';
import '../admisiones.css';

export default function Documentos() {
  const { can } = useSession();
  const [rows, setRows] = useState<DocumentoGlobal[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => { getDocumentosAdmisiones().then(setRows).catch(e => setError(e instanceof Error ? e.message : 'No se pudieron cargar los documentos.')); }, []);

  const abrir = (id: number) => { sessionStorage.setItem('siao_admisiones_registro', String(id)); navigate('/admisiones/expediente'); };

  const ver = async (row: DocumentoGlobal) => {
    if (!row.id_version) return;
    setError('');
    try { await verArchivoDocumento(row.id_version); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo abrir el archivo.'); }
  };

  const descargar = async (row: DocumentoGlobal) => {
    if (!row.id_version) return;
    setError('');
    try { await descargarArchivoDocumento(row.id_version, row.nombre_archivo || `documento-${row.id_version}`); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo descargar el archivo.'); }
  };
  return <>
    <PageHeader title="Documentos" subtitle="Cola documental de Admisiones: pendientes, observados y validados." />
    {error && <div className="adm-error">{error}</div>}
    <div className="table-wrap"><table className="table"><thead><tr><th>Persona</th><th>Programa</th><th>Requisito</th><th>Archivo</th><th>Estado</th><th>Acción</th></tr></thead><tbody>
      {rows.map(r => <tr key={r.id_documento}><td><strong>{r.estudiante}</strong></td><td>{r.programa}</td><td>{r.requisito}</td><td>{r.nombre_archivo || '—'}</td><td><span className={`adm-badge ${r.estado === 'VALIDADO' ? 'ok' : r.estado === 'OBSERVADO' ? 'danger' : 'warn'}`}>{r.estado}</span></td><td><div className="adm-table-actions">
        {r.id_version && <button className="adm-btn secondary" onClick={() => ver(r)}>Ver archivo</button>}
        {r.id_version && can('admisiones.documentos.descargar') && <button className="adm-btn secondary" onClick={() => descargar(r)}>Descargar</button>}
        <button className="adm-btn" onClick={() => abrir(r.id_registro_marketing)}>Ver expediente</button>
      </div></td></tr>)}
      {!rows.length && !error && <tr><td colSpan={6}>No hay documentos para mostrar.</td></tr>}
    </tbody></table></div>
  </>;
}
