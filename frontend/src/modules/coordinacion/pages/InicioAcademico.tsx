import {useEffect,useState} from 'react';
import {PageHeader} from '../../../shared/components/PageHeader';
import {getInicio,type InicioAcademico} from '../services/coordinacion.service';
import '../coordinacion.css';

const badge=(s:string)=>s==='CRITICA'?'red':s==='ALTA'?'orange':'blue';
export default function InicioAcademico(){
 const [data,setData]=useState<InicioAcademico|null>(null);const [error,setError]=useState('');
 useEffect(()=>{getInicio().then(setData).catch(e=>setError(e.message))},[]);
 const m=data?.metricas;
 return <><PageHeader title="Inicio Académico" subtitle="Situación operativa de programas, módulos, docentes e incidencias que requieren atención."/>
 {error&&<div className="error">{error}</div>}
 <div className="coord-grid">
  {[['Programas vigentes',m?.programas_vigentes],['Módulos en curso',m?.modulos_en_curso],['Próximos 7 días',m?.modulos_proximos],['Usuarios docentes pendientes',m?.usuarios_docentes_pendientes],['Incidencias abiertas',m?.incidencias_abiertas],['Alertas críticas',m?.alertas_criticas]].map(([l,v])=><div className="card coord-kpi" key={String(l)}><small>{l}</small><div className="metric">{v??'—'}</div></div>)}
 </div>
 <div className="coord-section-title"><h2>Qué requiere atención</h2></div>
 <div className="card">{!data?<div className="coord-empty">Cargando…</div>:data.atencion_hoy.length===0?<div className="coord-empty">No hay alertas académicas prioritarias.</div>:data.atencion_hoy.map((a,i)=><div className="coord-alert" key={`${a.tipo}-${i}`} style={{padding:'10px 0',borderBottom:i<data.atencion_hoy.length-1?'1px solid var(--border)':'none'}}><span className={`coord-dot ${a.severidad.toLowerCase()}`}/><div><span className={`badge ${badge(a.severidad)}`}>{a.severidad}</span><strong>{a.titulo}</strong><p>{a.detalle}</p></div></div>)}</div>
 </>;
}
