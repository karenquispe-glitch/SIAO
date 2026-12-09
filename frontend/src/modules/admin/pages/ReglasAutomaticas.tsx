import {useEffect,useState} from 'react';
import {PageHeader} from '../../../shared/components/PageHeader';
import {ErrorMessage} from '../../../shared/components/ErrorMessage';
import {ejecutarReglas,getReglas,guardarReglas,type ReglaAutomatica} from '../services/admin.service';
import '../admin.css';

type Unit='HORAS'|'DIAS';
const meta:Record<string,{unit:Unit;aviso:string;alta:string;critica?:string;nota:string}>={
  SEGUIMIENTO_VENCIDO:{unit:'HORAS',aviso:'Avisar al responsable después de',alta:'Escalar al área después de',critica:'Escalar a Gerencia después de',nota:'0 horas significa: alertar apenas vence la próxima fecha del seguimiento.'},
  DOCUMENTO_OBSERVADO:{unit:'DIAS',aviso:'Recordar corrección después de',alta:'Escalar alerta después de',nota:'La regla se cierra automáticamente cuando el documento deja de estar OBSERVADO.'},
  CREDENCIAL_PENDIENTE:{unit:'HORAS',aviso:'Avisar a Sistemas/Admin después de',alta:'Prioridad ALTA después de',critica:'Escalar a Gerencia después de',nota:'Se cierra cuando la solicitud se marca como enviada.'},
  EXPEDIENTE_DETENIDO:{unit:'DIAS',aviso:'Generar alerta después de',alta:'Avisar al área después de',critica:'Escalar a Gerencia después de',nota:'Solo controla expedientes abiertos: nueva, documentación, observada o en revisión.'},
};
const factor=(u:Unit)=>u==='DIAS'?1440:60;
const fromMinutes=(v:number|null,u:Unit)=>v===null?'':String(Number((v/factor(u)).toFixed(2)));
const toMinutes=(v:string,u:Unit)=>v===''?null:Math.round(Number(v)*factor(u));

export default function ReglasAutomaticas(){
  const [reglas,setReglas]=useState<ReglaAutomatica[]>([]);
  const [error,setError]=useState('');const [msg,setMsg]=useState('');const [saving,setSaving]=useState(false);const [running,setRunning]=useState(false);
  const ultima=reglas.reduce<string|null>((acc,r)=>r.ultima_ejecucion_en&&(!acc||r.ultima_ejecucion_en>acc)?r.ultima_ejecucion_en:acc,null);
  const cargar=()=>getReglas().then(setReglas).catch(e=>setError(e.message));
  useEffect(()=>{cargar()},[]);
  const patch=(codigo:string,data:Partial<ReglaAutomatica>)=>setReglas(rs=>rs.map(r=>r.codigo===codigo?{...r,...data}:r));
  const setThreshold=(r:ReglaAutomatica,key:'aviso_minutos'|'alta_minutos'|'critica_minutos',value:string)=>{const m=meta[r.codigo];if(!m)return;const converted=toMinutes(value,m.unit);patch(r.codigo,{[key]:key==='aviso_minutos'?(converted??0):converted} as Partial<ReglaAutomatica>)};
  const save=async()=>{setSaving(true);setError('');setMsg('');try{const x=await guardarReglas(reglas);setMsg(x.message);await cargar()}catch(e:any){setError(e.message)}finally{setSaving(false)}};
  const run=async()=>{setRunning(true);setError('');setMsg('');try{const x=await ejecutarReglas();const r=x.resumen;setMsg(`${x.message} Coincidencias: ${r.seguimientos||0} seguimientos, ${r.documentos||0} documentos, ${r.credenciales||0} credenciales y ${r.expedientes||0} expedientes. Alertas nuevas: ${r.alertas_creadas||0}.`);await cargar()}catch(e:any){setError(e.message)}finally{setRunning(false)}};
  return <>
    <PageHeader title="Reglas automáticas" subtitle="SIAO detecta demoras, genera alertas y escala casos. Nunca valida documentos, cierra casos ni envía credenciales por sí solo."/>
    {error&&<ErrorMessage message={error}/>} {msg&&<div className="admin-ok">{msg}</div>}
    <div className="admin-actions">
      <button className="btn btn-primary" onClick={save} disabled={saving||!reglas.length}>{saving?'Guardando...':'Guardar configuración'}</button>
      <button className="btn admin-btn-secondary" onClick={run} disabled={running}>{running?'Procesando...':'Ejecutar ahora'}</button>
      <span className="admin-muted">Revisión automática: cada 15 minutos{ultima?` · Última ejecución: ${new Date(ultima).toLocaleString()}`:''}</span>
    </div>
    <div className="admin-rules-grid">
      {reglas.map(r=>{const m=meta[r.codigo]||{unit:'HORAS' as Unit,aviso:'Primer aviso',alta:'Escalamiento',critica:'Crítico',nota:''};const unitLabel=m.unit==='DIAS'?'días':'horas';return <section className={`admin-rule-card ${r.activo?'on':'off'}`} key={r.codigo}>
        <div className="admin-rule-head"><div><span className="admin-code">{r.codigo}</span><h3>{r.nombre}</h3></div><label className="admin-switch"><input type="checkbox" checked={r.activo} onChange={e=>patch(r.codigo,{activo:e.target.checked})}/><span>{r.activo?'Activa':'Desactivada'}</span></label></div>
        <p>{r.descripcion}</p>
        <div className="admin-rule-fields">
          <label>{m.aviso}<div><input type="number" min="0" step={m.unit==='DIAS'?'1':'1'} value={fromMinutes(r.aviso_minutos,m.unit)} onChange={e=>setThreshold(r,'aviso_minutos',e.target.value)}/><span>{unitLabel}</span></div></label>
          {r.alta_minutos!==null&&<label>{m.alta}<div><input type="number" min="1" value={fromMinutes(r.alta_minutos,m.unit)} onChange={e=>setThreshold(r,'alta_minutos',e.target.value)}/><span>{unitLabel}</span></div></label>}
          {r.critica_minutos!==null&&m.critica&&<label>{m.critica}<div><input type="number" min="1" value={fromMinutes(r.critica_minutos,m.unit)} onChange={e=>setThreshold(r,'critica_minutos',e.target.value)}/><span>{unitLabel}</span></div></label>}
        </div>
        <div className="admin-rule-note">{m.nota}</div>
      </section>})}
    </div>
    <div className="admin-warning"><strong>Protección:</strong> estas reglas únicamente crean, actualizan, escalan o resuelven alertas de control. Las decisiones operativas continúan en manos del usuario responsable.</div>
  </>;
}
