import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getAlertas, type AlertaEstrategica } from '../services/gerencia.service';
import '../gerencia.css';

export default function AlertasEstrategicas(){
  const [rows,setRows]=useState<AlertaEstrategica[]>([]); const [error,setError]=useState('');
  useEffect(()=>{getAlertas().then(setRows).catch(e=>setError(e.message))},[]);
  if(error) return <div className="error">{error}</div>;
  return <><PageHeader title="Alertas Estratégicas" subtitle="Solo situaciones activas que requieren conocimiento o decisión de Gerencia."/>
    <div className="table-wrap"><table className="table strategic-table"><thead><tr><th>Nivel</th><th>Alerta</th><th>Relacionado</th><th>Programa</th><th>Fecha</th></tr></thead><tbody>
      {rows.map(r=><tr key={r.id_alerta}><td><span className={`severity ${r.severidad}`}>{r.severidad}</span></td><td><strong>{r.titulo}</strong><br/><small>{r.detalle}</small></td><td>{r.estudiante || 'General'}</td><td>{r.programa || '—'}</td><td>{new Date(r.creada_en).toLocaleDateString()}</td></tr>)}
      {rows.length===0 && <tr><td colSpan={5} className="empty">No existen alertas estratégicas activas.</td></tr>}
    </tbody></table></div>
  </>;
}
