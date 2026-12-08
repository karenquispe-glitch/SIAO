import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getAlertasAdmisiones, type AlertaAdmisiones } from '../services/admisiones.service';
import '../admisiones.css';

export default function Alertas() {
  const [rows, setRows] = useState<AlertaAdmisiones[]>([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => { getAlertasAdmisiones().then(setRows).catch(e => setError(e instanceof Error ? e.message : 'No se pudieron cargar las alertas.')); }, []);
  const abrir = (id?: number) => { if (!id) return; sessionStorage.setItem('siao_admisiones_registro', String(id)); navigate('/admisiones/expediente'); };

  return <>
    <PageHeader title="Alertas" subtitle="Casos documentales que requieren atención de Admisiones." />
    {error && <div className="adm-error">{error}</div>}
    <div className="adm-alert-list">
      {rows.map(a => <div className="adm-card adm-alert" key={a.id_alerta}>
        <div><span className={`adm-badge ${a.severidad === 'CRITICA' || a.severidad === 'ALTA' ? 'danger' : 'warn'}`}>{a.severidad}</span><h3>{a.titulo}</h3><p>{a.detalle}</p><small>{a.estudiante || 'Caso general'}{a.programa ? ` · ${a.programa}` : ''}</small></div>
        {a.id_registro_marketing && <button className="adm-btn" onClick={() => abrir(a.id_registro_marketing)}>Abrir expediente</button>}
      </div>)}
      {!rows.length && !error && <div className="adm-card">No hay alertas activas para Admisiones.</div>}
    </div>
  </>;
}
