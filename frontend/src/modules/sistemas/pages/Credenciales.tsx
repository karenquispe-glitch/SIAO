import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { useSession } from '../../../core/session/SessionContext';
import { enviarCredencialSistemas, getCredencialesSistemas, type CredencialSistemas } from '../services/sistemas.service';

export default function SistemasCredenciales(){
  const { can } = useSession();
  const [rows,setRows]=useState<CredencialSistemas[]>([]); const [error,setError]=useState(''); const [saving,setSaving]=useState<number|null>(null);
  const load=()=>getCredencialesSistemas().then(setRows).catch(e=>setError(e.message)); useEffect(()=>{ void load(); },[]);
  const enviar=async(id:number)=>{setSaving(id);setError('');try{await enviarCredencialSistemas(id);await load()}catch(e){setError(e instanceof Error?e.message:'No se pudo actualizar.')}finally{setSaving(null)}};
  return <><PageHeader title="Accesos y credenciales" subtitle="Soporte puede atender solicitudes operativas de credenciales sin acceder a la configuración global del Administrador Central."/>{error&&<div className="error">{error}</div>}
  <div className="table-wrap"><table className="table"><thead><tr><th>Persona</th><th>Programa</th><th>Solicitud</th><th>Estado</th><th>Envío</th><th></th></tr></thead><tbody>{rows.map(r=><tr key={r.id_solicitud}><td><strong>{r.estudiante}</strong></td><td>{r.programa}</td><td>{new Date(r.fecha_solicitud).toLocaleString('es-BO')}</td><td>{r.estado}</td><td>{r.fecha_envio?new Date(r.fecha_envio).toLocaleString('es-BO'):'—'}</td><td>{can('sistemas.credenciales.enviar')&&['PENDIENTE','SOLICITADO','SOLICITADA'].includes(r.estado.toUpperCase())&&<button className="btn btn-primary" disabled={saving===r.id_solicitud} onClick={()=>enviar(r.id_solicitud)}>{saving===r.id_solicitud?'Guardando...':'Marcar accesos enviados'}</button>}</td></tr>)}</tbody></table></div></>;
}
