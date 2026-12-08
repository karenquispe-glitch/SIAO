import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getResumenSistemas, type ResumenSistemas } from '../services/sistemas.service';

export default function SistemasInicio(){
  const [data,setData]=useState<ResumenSistemas|null>(null); const [error,setError]=useState('');
  useEffect(()=>{getResumenSistemas().then(setData).catch(e=>setError(e.message))},[]);
  return <><PageHeader title="Sistemas / Soporte" subtitle="Operación diaria de soporte, accesos, credenciales y casos técnicos."/>
    {error&&<div className="error">{error}</div>}
    <div className="grid">
      <div className="card"><span>Credenciales pendientes</span><div className="metric">{data?.credenciales_pendientes??0}</div></div>
      <div className="card"><span>Casos de soporte abiertos</span><div className="metric">{data?.casos_soporte_abiertos??0}</div></div>
      <div className="card"><span>Casos demorados</span><div className="metric">{data?.casos_demorados??0}</div></div>
      <div className="card"><span>Resueltos hoy</span><div className="metric">{data?.resueltos_hoy??0}</div></div>
    </div>
    <div className="card" style={{marginTop:16}}><h3 style={{marginTop:0}}>Acciones rápidas</h3><div style={{display:'flex',gap:10,flexWrap:'wrap'}}><Link className="btn btn-primary" to="/seguimientos">Abrir seguimientos</Link><Link className="btn btn-accent" to="/sistemas/credenciales">Gestionar credenciales</Link></div></div>
  </>;
}
