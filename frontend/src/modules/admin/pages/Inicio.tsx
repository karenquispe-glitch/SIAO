import {useEffect,useState} from 'react';
import {PageHeader} from '../../../shared/components/PageHeader';
import {ErrorMessage} from '../../../shared/components/ErrorMessage';
import {Loading} from '../../../shared/components/Loading';
import {getResumenAdmin,type AdminResumen} from '../services/admin.service';
import '../admin.css';
export default function Inicio(){
 const [data,setData]=useState<AdminResumen|null>(null); const [error,setError]=useState('');
 useEffect(()=>{getResumenAdmin().then(setData).catch(e=>setError(e.message))},[]);
 return <><PageHeader title="Inicio" subtitle="Control central de accesos, configuración y operación de SIAO."/>{error&&<ErrorMessage message={error}/>} {!data&&!error&&<Loading/>}
 {data&&<><div className="admin-grid">
  <div className="admin-metric"><small>Usuarios habilitados</small><strong>{data.usuarios_habilitados}</strong></div>
  <div className="admin-metric"><small>Roles activos</small><strong>{data.roles_activos}</strong></div>
  <div className="admin-metric"><small>Programas activos</small><strong>{data.programas_activos}</strong></div>
  <div className="admin-metric"><small>Credenciales pendientes</small><strong>{data.credenciales_pendientes}</strong></div>
  <div className="admin-metric"><small>Seguimientos abiertos</small><strong>{data.seguimientos_abiertos}</strong></div>
  <div className="admin-metric"><small>Alertas activas</small><strong>{data.alertas_activas}</strong></div>
  <div className="admin-metric"><small>Acciones auditadas hoy</small><strong>{data.auditoria_hoy}</strong></div>
  <div className="admin-metric"><small>Artículos de conocimiento</small><strong>{data.articulos_activos}</strong></div>
 </div><div className="admin-panel"><h3>Prioridades del Administrador Central</h3><p className="admin-muted">Gestiona accesos y roles críticos, parametriza requisitos, atiende credenciales, configura reglas, revisa integraciones y conserva la auditoría. La operación diaria de soporte puede delegarse al rol Sistemas / Soporte.</p></div></>}</>
}
