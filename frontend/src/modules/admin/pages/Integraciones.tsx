import {useEffect,useState} from 'react';
import {PageHeader} from '../../../shared/components/PageHeader';
import {ErrorMessage} from '../../../shared/components/ErrorMessage';
import {getIntegraciones,probarIntegracion,type IntegracionEstado} from '../services/admin.service';
import {StatusBadge} from '../../../shared/components/StatusBadge';
import '../admin.css';

export default function Integraciones(){
  const [rows,setRows]=useState<IntegracionEstado[]>([]),[error,setError]=useState(''),[testing,setTesting]=useState('');
  const load=()=>getIntegraciones().then(setRows).catch(e=>setError(e.message));
  useEffect(()=>{load()},[]);
  const test=async(code:string)=>{setError('');setTesting(code);try{const r=await probarIntegracion(code);setRows(prev=>prev.map(x=>x.codigo===code?r:x))}catch(e:any){setError(e.message)}finally{setTesting('')}};
  return <>
    <PageHeader title="Integraciones" subtitle="Pruebas reales de las conexiones esenciales de SIAO."/>
    {error&&<ErrorMessage message={error}/>} 
    <div className="admin-panel">
      {rows.map(r=><div className="admin-integration" key={r.codigo}>
        <div><div className="admin-actions"><strong>{r.nombre}</strong><StatusBadge value={r.estado}/></div><p className="admin-muted">{r.detalle}</p>
          {r.solo_lectura&&<small>Modo: solo lectura</small>}
          {r.metadatos&&Object.keys(r.metadatos).length>0&&<div className="admin-integration-meta">{Object.entries(r.metadatos).map(([k,v])=><span key={k}><b>{k.split('_').join(' ')}</b>: {String(v)}</span>)}</div>}
          {r.codigo==='IA_ASISTENTE'&&r.estado==='NO_CONFIGURADA'&&<div className="admin-warning">Para activar la IA gratuita agrega <code>OPENROUTER_API_KEY</code> en <code>backend/.env</code>. La clave nunca se guarda en React ni en PostgreSQL.</div>}
        </div>
        <button className="btn admin-btn-secondary" disabled={testing===r.codigo} onClick={()=>test(r.codigo)}>{testing===r.codigo?'Probando…':'Probar conexión'}</button>
      </div>)}
    </div>
  </>;
}
