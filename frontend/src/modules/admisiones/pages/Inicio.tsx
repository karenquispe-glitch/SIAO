import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getResumenAdmisiones, type ResumenAdmisiones } from '../services/admisiones.service';
import '../admisiones.css';

export default function Inicio() {
  const [data, setData] = useState<ResumenAdmisiones | null>(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => { getResumenAdmisiones().then(setData).catch(e => setError(e instanceof Error ? e.message : 'No se pudo cargar el resumen.')); }, []);

  return <>
    <PageHeader title="Inicio" subtitle="Resumen operativo de expedientes y documentos pendientes de Admisiones." />
    {error && <div className="adm-error">{error}</div>}
    {data && <>
      <div className="adm-grid stats">
        <div className="adm-stat"><span>Expedientes por revisar</span><strong>{data.expedientes_pendientes}</strong></div>
        <div className="adm-stat"><span>Documentos pendientes</span><strong>{data.documentos_pendientes}</strong></div>
        <div className="adm-stat"><span>Documentos observados</span><strong>{data.documentos_observados}</strong></div>
        <div className="adm-stat"><span>Expedientes completos</span><strong>{data.expedientes_completos}</strong></div>
        <div className="adm-stat"><span>Alertas activas</span><strong>{data.alertas_activas}</strong></div>
      </div>
      <div className="adm-card">
        <div className="adm-card-head"><div><h3>Qué debo atender</h3><p>Expedientes actualmente enviados por Marketing.</p></div><button className="adm-btn" onClick={() => navigate('/admisiones/revision')}>Ir a revisión</button></div>
        {data.expedientes_pendientes === 0 ? <p>No hay expedientes pendientes.</p> : <p>Tienes <strong>{data.expedientes_pendientes}</strong> expediente(s) esperando revisión y <strong>{data.documentos_pendientes}</strong> documento(s) pendientes.</p>}
      </div>
    </>}
  </>;
}
