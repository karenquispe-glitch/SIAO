import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { useSession } from '../../../core/session/SessionContext';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { enviarCredencialSistemas, getCredencialesSistemas, rechazarCredencialSistemas, type CredencialSistemas } from '../services/sistemas.service';

export default function SistemasCredenciales(){
  const { can }=useSession(); const [rows,setRows]=useState<CredencialSistemas[]>([]); const [error,setError]=useState(''); const [saving,setSaving]=useState<number|null>(null);
  const load=()=>getCredencialesSistemas().then(setRows).catch(e=>setError(e.message)); useEffect(()=>{void load()},[]);
  const enviar=async(id:number)=>{setSaving(id);setError('');try{await enviarCredencialSistemas(id);await load()}catch(e){setError(e instanceof Error?e.message:'No se pudo actualizar.')}finally{setSaving(null)}};
  const rechazar=async(id:number)=>{const motivo=window.prompt('Indica el motivo del rechazo. Marketing podrá corregir y volver a solicitar:');if(!motivo?.trim())return;setSaving(id);setError('');try{await rechazarCredencialSistemas(id,motivo.trim());await load()}catch(e){setError(e instanceof Error?e.message:'No se pudo rechazar.')}finally{setSaving(null)}};
  return <><PageHeader title="Accesos y credenciales" subtitle="Revisa cada solicitud y decide si corresponde enviar los accesos o rechazarla indicando qué debe corregirse."/>
    {error&&<div className="error">{error}</div>}
    <div className="table-wrap"><table className="table"><thead><tr><th>Persona</th><th>Programa</th><th>Origen</th><th>Documentación</th><th>Pago</th><th>Solicitud</th><th>Estado</th><th>Resultado</th><th>Acción</th></tr></thead>
      <tbody>{rows.map(r=><tr key={r.id_solicitud}><td><strong>{r.estudiante}</strong></td><td>{r.programa}</td><td>{r.origen??'EXTERNA'}</td>
        <td><StatusBadge value={r.estado_documental??'NO_DISPONIBLE'}/></td><td><StatusBadge value={r.estado_pago??'NO_DISPONIBLE'}/></td>
        <td>{new Date(r.fecha_solicitud).toLocaleString('es-BO')}<br/><small>{r.solicitado_por??'—'}</small></td><td><StatusBadge value={r.estado}/></td>
        <td>{r.estado.toUpperCase()==='RECHAZADA'?(r.motivo_rechazo??'Rechazada'):r.estado.toUpperCase()==='ENVIADO'?`Enviado${r.atendido_por?` por ${r.atendido_por}`:''}`:'—'}</td>
        <td>{can('sistemas.credenciales.enviar')&&r.estado.toUpperCase()==='PENDIENTE'&&<div style={{display:'flex',gap:8,flexWrap:'wrap'}}><button className="btn btn-primary" disabled={saving===r.id_solicitud} onClick={()=>enviar(r.id_solicitud)}>Marcar enviados</button><button className="btn" disabled={saving===r.id_solicitud} onClick={()=>rechazar(r.id_solicitud)}>Rechazar</button></div>}</td>
      </tr>)}</tbody></table></div>
  </>;
}
