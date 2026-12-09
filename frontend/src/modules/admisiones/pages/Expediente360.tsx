import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../core/auth/AuthContext';
import { useSession } from '../../../core/session/SessionContext';
import { PageHeader } from '../../../shared/components/PageHeader';
import { descargarArchivoDocumento, getBandejaRevision, getExpedienteRegistro, revisarDocumento, verArchivoDocumento, type BandejaRevisionItem, type ExpedienteAdmisiones } from '../services/admisiones.service';
import '../admisiones.css';

export default function Expediente360() {
  const { user } = useAuth();
  const { can } = useSession();
  const [bandeja, setBandeja] = useState<BandejaRevisionItem[]>([]);
  const [selected, setSelected] = useState<number | null>(() => {
    const value = sessionStorage.getItem('siao_admisiones_registro');
    return value ? Number(value) : null;
  });
  const [data, setData] = useState<ExpedienteAdmisiones | null>(null);
  const [error, setError] = useState('');
  const [observando, setObservando] = useState<number | null>(null);
  const [motivo, setMotivo] = useState('');
  const [saving, setSaving] = useState(false);

  const cargar = async (id: number) => {
    setError('');
    try {
      const result = await getExpedienteRegistro(id);
      setData(result);
      setSelected(id);
      sessionStorage.setItem('siao_admisiones_registro', String(id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar el expediente.');
    }
  };

  useEffect(() => {
    getBandejaRevision().then(rows => {
      setBandeja(rows);
      if (!selected && rows[0]) cargar(rows[0].id_registro_marketing);
    }).catch(() => undefined);
    if (selected) cargar(selected);
  }, []);

  const progreso = useMemo(() => {
    if (!data) return { total: 0, validados: 0, observados: 0, pendientes: 0 };
    const total = data.documentos.filter(d => d.obligatorio && d.requiere_archivo).length;
    return {
      total,
      validados: data.documentos.filter(d => d.estado === 'VALIDADO').length,
      observados: data.documentos.filter(d => d.estado === 'OBSERVADO').length,
      pendientes: data.documentos.filter(d => d.estado === 'PENDIENTE_REVISION').length,
    };
  }, [data]);


  const abrirArchivo = async (versionId: number) => {
    setError('');
    try { await verArchivoDocumento(versionId); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo abrir el archivo.'); }
  };

  const descargarArchivo = async (versionId: number, nombre: string) => {
    setError('');
    try { await descargarArchivoDocumento(versionId, nombre); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo descargar el archivo.'); }
  };

  const revisar = async (versionId: number, resultado: 'VALIDADO' | 'OBSERVADO') => {
    if (!user) return;
    if (resultado === 'OBSERVADO' && !motivo.trim()) {
      setError('Escribe el motivo de la observación.');
      return;
    }
    setSaving(true); setError('');
    try {
      await revisarDocumento(versionId, resultado, user.id_externo, resultado === 'OBSERVADO' ? motivo.trim() : '');
      setObservando(null); setMotivo('');
      if (selected) await cargar(selected);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo guardar la revisión.');
    } finally { setSaving(false); }
  };

  return <>
    <PageHeader title="Expediente 360°" subtitle="Revisa la inscripción, requisitos y documentos desde una sola vista." />
    {error && <div className="adm-error">{error}</div>}

    <div className="adm-card adm-selector">
      <label>Expediente a revisar</label>
      <select value={selected ?? ''} onChange={e => cargar(Number(e.target.value))}>
        <option value="">Selecciona...</option>
        {bandeja.map(r => <option key={r.id_registro_marketing} value={r.id_registro_marketing}>{r.estudiante} — {r.programa}</option>)}
      </select>
    </div>

    {!data ? <div className="adm-card">Selecciona un expediente desde Revisión de Inscripciones.</div> : <>
      <div className="adm-grid stats">
        <div className="adm-stat"><span>Estado</span><strong>{data.inscripcion.estado_operativo}</strong></div>
        <div className="adm-stat"><span>Validados</span><strong>{progreso.validados}/{progreso.total}</strong></div>
        <div className="adm-stat"><span>Observados</span><strong>{progreso.observados}</strong></div>
        <div className="adm-stat"><span>Pendientes</span><strong>{progreso.pendientes}</strong></div>
      </div>

      <div className="adm-card adm-persona">
        <div><small>Persona</small><strong>{data.inscripcion.estudiante}</strong></div>
        <div><small>Programa</small><strong>{data.inscripcion.programa}</strong></div>
        <div><small>Origen</small><strong>{data.inscripcion.origen}</strong></div>
        <div><small>Procedencia / Canal</small><strong>{data.inscripcion.procedencia || '—'} / {data.inscripcion.canal || '—'}</strong></div>
        <div><small>Pago</small><strong>{data.inscripcion.estado_pago}</strong></div>
        <div><small>Prioridad</small><strong>{data.inscripcion.prioridad}</strong></div>
        <div><small>Seguimiento</small><Link className="adm-btn secondary" to="/seguimientos">Registrar / ver seguimiento</Link></div>
      </div>

      <div className="adm-doc-list">
        {data.documentos.map(doc => <div className="adm-doc" key={doc.id_requisito_programa}>
          <div className="adm-doc-main">
            <div><strong>{doc.requisito}</strong>{doc.obligatorio && <span className="adm-required">Obligatorio</span>}</div>
            <small>{doc.nombre_archivo || 'Sin archivo cargado'} {doc.numero_version ? `· versión ${doc.numero_version}` : ''}</small>
            {doc.observacion && <div className="adm-observation">Última observación: {doc.observacion}</div>}
          </div>
          <div className="adm-doc-actions">
            <span className={`adm-badge ${doc.estado === 'VALIDADO' ? 'ok' : doc.estado === 'OBSERVADO' ? 'danger' : doc.estado === 'PENDIENTE_REVISION' ? 'warn' : 'muted'}`}>{doc.estado}</span>
            {doc.id_version && <>
              <button className="adm-btn secondary" onClick={() => abrirArchivo(doc.id_version!)}>Ver</button>
              {can('admisiones.documentos.descargar') && <button className="adm-btn secondary" onClick={() => descargarArchivo(doc.id_version!, doc.nombre_archivo || `documento-${doc.id_version}`)}>Descargar</button>}
            </>}
            {doc.id_version && doc.estado === 'PENDIENTE_REVISION' && <>
              {can('admisiones.documentos.validar') && <button disabled={saving} className="adm-btn success" onClick={() => revisar(doc.id_version!, 'VALIDADO')}>Validar</button>}
              {can('admisiones.documentos.observar') && <button disabled={saving} className="adm-btn danger" onClick={() => { setObservando(doc.id_version!); setMotivo(''); }}>Observar</button>}
            </>}
          </div>
          {can('admisiones.documentos.observar') && observando === doc.id_version && <div className="adm-observe-box">
            <textarea value={motivo} onChange={e => setMotivo(e.target.value)} placeholder="Motivo de la observación..." />
            <button disabled={saving} className="adm-btn danger" onClick={() => revisar(doc.id_version!, 'OBSERVADO')}>Guardar observación</button>
            <button className="adm-btn secondary" onClick={() => setObservando(null)}>Cancelar</button>
          </div>}
        </div>)}
      </div>
    </>}
  </>;
}
