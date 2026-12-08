import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getCuellos, type CuelloBotella } from '../services/gerencia.service';
import '../gerencia.css';

export default function CuellosBotella(){
  const [rows,setRows]=useState<CuelloBotella[]>([]); const [error,setError]=useState('');
  useEffect(()=>{getCuellos().then(setRows).catch(e=>setError(e.message))},[]);
  if(error) return <div className="error">{error}</div>;
  return <><PageHeader title="Cuellos de Botella" subtitle="Problemas detectados a partir de los procesos reales del sistema."/>
    <div className="bottleneck-grid">{rows.map((r,i)=><div className="bottleneck-card" key={i}>
      <span className={`severity ${r.severidad}`}>{r.severidad}</span><h4>{r.titulo}</h4><div className="metric">{r.cantidad}</div><p>{r.detalle}</p>
      {r.items && r.items.length>0 && <ul>{r.items.map(x=><li key={x.nombre}>{x.nombre}: {x.total}</li>)}</ul>}
    </div>)}</div>
  </>;
}
