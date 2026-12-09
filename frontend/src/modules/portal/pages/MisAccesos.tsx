import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Loading } from '../../../shared/components/Loading';
import { ErrorMessage } from '../../../shared/components/ErrorMessage';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { getPortal } from '../services/portal.service';

type Accesos={id_solicitud:number;estado:string;fecha_solicitud:string;fecha_envio?:string|null;fecha_rechazo?:string|null;motivo_rechazo?:string|null;atendido_por?:string|null;};
export default function MisAccesos(){
  const [data,setData]=useState<any>(null);const [loading,setLoading]=useState(true);const [error,setError]=useState('');
  useEffect(()=>{getPortal().then(setData).catch(e=>setError(e.message)).finally(()=>setLoading(false))},[]);if(loading)return <Loading/>;
  const acceso:Accesos|null=data?.accesos??null;
  return <><PageHeader title="Mis Accesos" subtitle="Consulta el estado de la solicitud y envío de tus credenciales."/>{error&&<ErrorMessage message={error}/>} 
    {!acceso&&<div className="card"><strong>Aún no existe una solicitud de accesos.</strong><p>Marketing puede solicitar tus credenciales mientras continúan los demás procesos.</p></div>}
    {acceso&&<div className="card"><div style={{display:'flex',gap:12,alignItems:'center',marginBottom:12}}><strong>Estado:</strong><StatusBadge value={acceso.estado}/></div>
      <p><strong>Solicitud:</strong> {new Date(acceso.fecha_solicitud).toLocaleString('es-BO')}</p>{acceso.fecha_envio&&<p><strong>Enviadas:</strong> {new Date(acceso.fecha_envio).toLocaleString('es-BO')}</p>}{acceso.atendido_por&&<p><strong>Atendido por:</strong> {acceso.atendido_por}</p>}
      {acceso.estado.toUpperCase()==='PENDIENTE'&&<p>Tu solicitud está registrada y pendiente de atención.</p>}
      {acceso.estado.toUpperCase()==='RECHAZADA'&&<p><strong>La solicitud requiere corrección:</strong> {acceso.motivo_rechazo??'Consulta con el área responsable para volver a solicitar.'}</p>}
      {acceso.estado.toUpperCase()==='ENVIADO'&&<p>Tus accesos fueron marcados como enviados. Si no puedes ingresar, podrás solicitar soporte desde SIAO.</p>}
    </div>}
  </>;
}
