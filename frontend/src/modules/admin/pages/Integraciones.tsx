import {useEffect,useState} from 'react';
import {PageHeader} from '../../../shared/components/PageHeader';
import {ErrorMessage} from '../../../shared/components/ErrorMessage';
import {getIntegraciones,probarIntegracion,type IntegracionEstado} from '../services/admin.service';
import {StatusBadge} from '../../../shared/components/StatusBadge';
import '../admin.css';
export default function Integraciones(){const [rows,setRows]=useState<IntegracionEstado[]>([]),[error,setError]=useState('');const load=()=>getIntegraciones().then(setRows).catch(e=>setError(e.message));useEffect(()=>{load()},[]);const test=async(code:string)=>{setError('');try{const r=await probarIntegracion(code);setRows(prev=>prev.map(x=>x.codigo===code?r:x))}catch(e:any){setError(e.message)}};return <><PageHeader title="Integraciones" subtitle="Estado técnico de las conexiones esenciales de SIAO."/>{error&&<ErrorMessage message={error}/>}<div className="admin-panel">{rows.map(r=><div className="admin-integration" key={r.codigo}><div><strong>{r.nombre}</strong> <StatusBadge value={r.estado}/><p className="admin-muted">{r.detalle}</p>{r.solo_lectura&&<small>Modo: solo lectura</small>}</div><button className="btn admin-btn-secondary" onClick={()=>test(r.codigo)}>Probar conexión</button></div>)}</div></>}
