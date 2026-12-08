import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getBandejaRevision, type BandejaRevisionItem } from '../services/admisiones.service';
import '../admisiones.css';

export default function RevisionInscripciones() {
  const [rows, setRows] = useState<BandejaRevisionItem[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getBandejaRevision().then(setRows).catch(e => setError(e instanceof Error ? e.message : 'No se pudo cargar la bandeja.'));
  }, []);

  const abrir = (row: BandejaRevisionItem) => {
    sessionStorage.setItem('siao_admisiones_registro', String(row.id_registro_marketing));
    navigate('/admisiones/expediente');
  };

  return <>
    <PageHeader title="Revisión de Inscripciones" subtitle="Expedientes enviados por Marketing para revisión documental." />
    {error && <div className="adm-error">{error}</div>}
    <div className="adm-card adm-note">Revisa primero los casos con prioridad alta, documentos observados o mayor cantidad de pendientes.</div>
    <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Persona</th><th>Programa</th><th>Procedencia</th><th>Canal</th><th>Origen</th><th>Validados</th><th>Observados</th><th>Pendientes</th><th>Faltantes</th><th>Acción</th></tr></thead>
        <tbody>
          {rows.map(r => <tr key={r.id_registro_marketing}>
            <td><strong>{r.estudiante}</strong></td><td>{r.programa}</td><td>{r.procedencia || '—'}</td><td>{r.canal || '—'}</td>
            <td><span className={`adm-badge ${r.origen === 'PROVISIONAL' ? 'warn' : 'info'}`}>{r.origen}</span></td>
            <td>{r.validados}</td><td>{r.observados}</td><td>{r.pendientes_revision}</td><td>{r.faltantes}</td>
            <td><button className="adm-btn" onClick={() => abrir(r)}>Revisar</button></td>
          </tr>)}
          {!rows.length && !error && <tr><td colSpan={10}>No hay expedientes pendientes de revisión.</td></tr>}
        </tbody>
      </table>
    </div>
  </>;
}
