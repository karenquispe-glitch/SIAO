import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getRiesgos, type RiesgoGerencia } from '../services/gerencia.service';
import '../gerencia.css';

export default function Riesgos(){
  const [rows,setRows]=useState<RiesgoGerencia[]>([]); const [error,setError]=useState('');
  useEffect(()=>{getRiesgos().then(setRows).catch(e=>setError(e.message))},[]);
  if(error) return <div className="error">{error}</div>;
  return <><PageHeader title="Riesgos" subtitle="Riesgos explicables basados en reglas y datos registrados; no son predicciones automáticas."/>
    <div className="risk-grid">{rows.map((r,i)=><div className="risk-card" key={i}><span className={`severity ${r.nivel}`}>{r.nivel}</span><h4>{r.sujeto}</h4><p>{r.tipo} · {r.programa}</p><ul>{r.motivos.map((m,j)=><li key={j}>{m}</li>)}</ul></div>)}
      {rows.length===0 && <div className="card empty">No se detectaron riesgos con las reglas actuales.</div>}
    </div>
  </>;
}
