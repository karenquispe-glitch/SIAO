import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { useSession } from '../../../core/session/SessionContext';
import {
  continuarSeguimiento,
  crearSeguimiento,
  derivarSeguimiento,
  getPersonasSeguimiento,
  getResponsablesSeguimiento,
  getResumenSeguimientos,
  getSeguimiento,
  getSeguimientos,
  resolverSeguimiento,
  type PersonaSeguimiento,
  type PrioridadSeguimiento,
  type ResponsableSeguimiento,
  type ResumenSeguimientos,
  type SeguimientoCaso,
  type SeguimientoDetalle,
} from '../services/seguimientos.service';
import '../seguimientos.css';

const areaLabels: Record<string,string> = {
  ADMIN: 'Administrador Central', MARKETING: 'Marketing', ADMISIONES: 'Admisiones',
  GERENCIA: 'Gerencia', COORDINACION: 'Coordinación Académica', CONTABILIDAD: 'Contabilidad',
  SISTEMAS: 'Sistemas / Soporte',
};
const canales = ['WhatsApp','Llamada','Correo','Presencial','Facebook','Web','Otro'];
const areasDestino = ['MARKETING','ADMISIONES','COORDINACION','CONTABILIDAD','SISTEMAS','ADMIN'];

const fmt = (value?: string | null) => value ? new Date(value).toLocaleString('es-BO', { dateStyle:'short', timeStyle:'short' }) : '—';
const duration = (mins: number) => mins >= 60 ? `${Math.floor(mins/60)}h ${mins%60}m` : `${mins} min`;

export default function Seguimientos() {
  const { role, can } = useSession();
  const [rows, setRows] = useState<SeguimientoCaso[]>([]);
  const [summary, setSummary] = useState<ResumenSeguimientos | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [estado, setEstado] = useState('');
  const [areaActual, setAreaActual] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [detail, setDetail] = useState<SeguimientoDetalle | null>(null);

  const readOnly = !can('seguimientos.continuar') && !can('seguimientos.derivar') && !can('seguimientos.resolver');
  const area = role ?? '';

  const load = async () => {
    if (!area) return;
    setLoading(true); setError('');
    try {
      const [list, sum] = await Promise.all([
        getSeguimientos(area, { q, estado, area_actual: areaActual }),
        getResumenSeguimientos(area),
      ]);
      setRows(list); setSummary(sum);
    } catch (e) { setError(e instanceof Error ? e.message : 'No se pudieron cargar los seguimientos.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [area, estado, areaActual]);

  const openDetail = async (id: number) => {
    if (!area) return;
    setError('');
    try { setDetail(await getSeguimiento(id, area)); }
    catch (e) { setError(e instanceof Error ? e.message : 'No se pudo abrir el historial.'); }
  };

  const gerencia = role === 'GERENCIA';
  const delayed = useMemo(() => rows.filter(r => r.demora_nivel !== 'NORMAL' && !['RESUELTO','CANCELADO'].includes(r.estado)), [rows]);

  return <>
    <PageHeader
      title={gerencia ? 'Seguimientos y tiempos de respuesta' : 'Seguimientos'}
      subtitle={gerencia
        ? 'Consulta global de casos, historial y alertas por demora. Gerencia no modifica los seguimientos.'
        : 'Registra lo conversado con cada persona, continúa el caso, derívalo a otra área o márcalo como resuelto.'}
    />

    {error && <div className="seg-error">{error}</div>}

    <div className="seg-stats">
      <div className="seg-stat"><span>Casos abiertos</span><strong>{summary?.abiertos ?? 0}</strong></div>
      <div className="seg-stat"><span>Seguimientos vencidos</span><strong>{summary?.vencidos ?? 0}</strong></div>
      <div className="seg-stat"><span>Casos demorados</span><strong>{summary?.demorados ?? 0}</strong></div>
      <div className="seg-stat"><span>Alertas críticas</span><strong>{summary?.criticos ?? 0}</strong></div>
      <div className="seg-stat"><span>Resueltos hoy</span><strong>{summary?.resueltos_hoy ?? 0}</strong></div>
    </div>

    {gerencia && summary && summary.por_area.length > 0 && <div className="card" style={{marginBottom:16}}>
      <strong>Tiempo de respuesta por área</strong>
      <div className="seg-area-grid">
        <div className="head">Área</div><div className="head">Abiertos</div><div className="head">Demorados</div><div className="head">Críticos</div><div className="head">Promedio sin actividad</div>
        {summary.por_area.map(a => <>
          <div key={`${a.area}-a`}><strong>{areaLabels[a.area] ?? a.area}</strong></div>
          <div key={`${a.area}-b`}>{a.abiertos}</div><div key={`${a.area}-c`}>{a.demorados}</div><div key={`${a.area}-d`}>{a.criticos}</div>
          <div key={`${a.area}-e`}>{duration(a.promedio_minutos_sin_actividad)}</div>
        </>)}
      </div>
      {delayed.length > 0 && <div style={{marginTop:12,color:'#991B1B',fontWeight:700}}>⚠ {delayed.length} caso(s) requieren atención por demora.</div>}
    </div>}

    <div className="seg-toolbar">
      <div className="seg-toolbar-left">
        <input className="seg-input" value={q} onChange={e=>setQ(e.target.value)} onKeyDown={e=>e.key==='Enter'&&load()} placeholder="Buscar persona, asunto o caso..." />
        <select className="seg-select" value={estado} onChange={e=>setEstado(e.target.value)}>
          <option value="">Todos los estados</option><option>EN_PROCESO</option><option>DERIVADO</option><option>RESUELTO</option>
        </select>
        {gerencia && <select className="seg-select" value={areaActual} onChange={e=>setAreaActual(e.target.value)}>
          <option value="">Todas las áreas</option>{areasDestino.map(a=><option key={a} value={a}>{areaLabels[a]}</option>)}
        </select>}
        <button className="seg-btn secondary" onClick={load}>Buscar</button>
      </div>
      {can('seguimientos.crear') && <div className="seg-toolbar-right"><button className="seg-btn primary" onClick={()=>setShowNew(true)}>+ Registrar seguimiento</button></div>}
    </div>

    {loading ? <div className="seg-empty">Cargando seguimientos...</div> : rows.length === 0 ? <div className="seg-empty">No hay casos para los filtros seleccionados.</div> : <div className="table-wrap">
      <table className="table">
        <thead><tr><th>Caso</th><th>Persona</th><th>Asunto</th><th>Área actual</th><th>Responsable</th><th>Estado</th><th>Última actividad</th><th>Demora</th><th></th></tr></thead>
        <tbody>{rows.map(r=><tr key={r.id_caso}>
          <td><strong>{r.codigo}</strong><br/><small>{r.prioridad}</small></td>
          <td><strong>{r.persona}</strong><br/><small>{r.programa}</small></td>
          <td>{r.asunto}</td><td>{areaLabels[r.area_actual] ?? r.area_actual}</td><td>{r.responsable_actual ?? 'Sin asignar'}</td>
          <td><span className={`seg-badge ${r.estado==='RESUELTO'?'ok':'normal'}`}>{r.estado}</span>{r.seguimiento_vencido && <><br/><span className="seg-badge alta">VENCIDO</span></>}</td>
          <td>{fmt(r.ultima_actividad_en)}<br/><small>{duration(r.minutos_sin_actividad)}</small></td>
          <td><span className={`seg-badge ${r.demora_nivel.toLowerCase()}`}>{r.demora_nivel}</span></td>
          <td><button className="seg-btn secondary" onClick={()=>openDetail(r.id_caso)}>Ver historial</button></td>
        </tr>)}</tbody>
      </table>
    </div>}

    {showNew && role && <NuevoSeguimiento role={role} onClose={()=>setShowNew(false)} onSaved={()=>{setShowNew(false);load();}} />}
    {detail && role && <DetalleSeguimiento role={role} detail={detail} readOnly={readOnly} onClose={()=>setDetail(null)} onUpdated={(d)=>{setDetail(d);load();}} />}
  </>;
}

function NuevoSeguimiento({role,onClose,onSaved}:{role:string;onClose:()=>void;onSaved:()=>void}) {
  const [search,setSearch]=useState(''); const [people,setPeople]=useState<PersonaSeguimiento[]>([]); const [person,setPerson]=useState<PersonaSeguimiento|null>(null);
  const [asunto,setAsunto]=useState(''); const [canal,setCanal]=useState('WhatsApp'); const [observacion,setObservacion]=useState(''); const [proxima,setProxima]=useState(''); const [prioridad,setPrioridad]=useState<PrioridadSeguimiento>('NORMAL');
  const [error,setError]=useState(''); const [saving,setSaving]=useState(false);
  useEffect(()=>{getPersonasSeguimiento('').then(setPeople).catch(()=>undefined)},[]);
  const buscar=()=>getPersonasSeguimiento(search).then(setPeople).catch(e=>setError(e.message));
  const save=async()=>{ if(!person){setError('Selecciona una persona.');return;} setSaving(true);setError(''); try{await crearSeguimiento({area:role,origen:person.origen,id_referencia:person.origen==='EXTERNA'?person.id_inscripcion!:person.id_registro_marketing!,asunto,canal,observacion,proxima_fecha:proxima||null,prioridad});onSaved();}catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.')}finally{setSaving(false)}};
  return <div className="seg-modal-backdrop"><div className="seg-modal small">
    <div className="seg-modal-head"><div><h2>Registrar seguimiento</h2><small>El área y tu usuario se registran automáticamente.</small></div><button className="seg-close" onClick={onClose}>✕</button></div>
    {error&&<div className="seg-error">{error}</div>}
    <div className="seg-form-grid">
      <div className="seg-form-group full"><label>Buscar persona</label><div style={{display:'flex',gap:8}}><input className="seg-input" style={{flex:1}} value={search} onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==='Enter'&&buscar()} placeholder="Nombre, CI o correo"/><button className="seg-btn secondary" onClick={buscar}>Buscar</button></div></div>
      <div className="seg-form-group full"><div className="seg-person-results">{people.map(p=><div key={`${p.origen}-${p.id_inscripcion??p.id_registro_marketing}`} className={`seg-person-option ${person===p?'selected':''}`} onClick={()=>setPerson(p)}><strong>{p.persona}</strong><small>{p.programa} · {p.origen}</small></div>)}</div></div>
      {person&&<div className="seg-form-group full"><div className="seg-selected-person"><strong>{person.persona}</strong><br/><small>{person.programa}</small></div></div>}
      <div className="seg-form-group full"><label>Asunto</label><input className="seg-input" value={asunto} onChange={e=>setAsunto(e.target.value)} placeholder="Ej.: No puede ingresar al aula virtual"/></div>
      <div className="seg-form-group"><label>Canal</label><select className="seg-select" value={canal} onChange={e=>setCanal(e.target.value)}>{canales.map(c=><option key={c}>{c}</option>)}</select></div>
      <div className="seg-form-group"><label>Prioridad</label><select className="seg-select" value={prioridad} onChange={e=>setPrioridad(e.target.value as PrioridadSeguimiento)}><option>NORMAL</option><option>ALTA</option><option>CRITICA</option></select></div>
      <div className="seg-form-group full"><label>Observación</label><textarea className="seg-textarea" value={observacion} onChange={e=>setObservacion(e.target.value)} placeholder="Escribe qué consultó la persona y qué se habló..."/></div>
      <div className="seg-form-group full"><label>Próximo seguimiento (opcional)</label><input className="seg-input" type="datetime-local" value={proxima} onChange={e=>setProxima(e.target.value)}/></div>
    </div>
    <div className="seg-actions-footer"><button className="seg-btn secondary" onClick={onClose}>Cancelar</button><button className="seg-btn primary" disabled={saving||!person||!asunto.trim()||!observacion.trim()} onClick={save}>{saving?'Guardando...':'Registrar seguimiento'}</button></div>
  </div></div>;
}

function DetalleSeguimiento({role,detail,readOnly,onClose,onUpdated}:{role:string;detail:SeguimientoDetalle;readOnly:boolean;onClose:()=>void;onUpdated:(d:SeguimientoDetalle)=>void}) {
  const { can } = useSession();
  const [mode,setMode]=useState<'CONTINUAR'|'DERIVAR'|'RESOLVER'|null>(null); const [canal,setCanal]=useState('WhatsApp'); const [obs,setObs]=useState(''); const [proxima,setProxima]=useState(''); const [destino,setDestino]=useState(''); const [responsables,setResponsables]=useState<ResponsableSeguimiento[]>([]); const [responsable,setResponsable]=useState(''); const [saving,setSaving]=useState(false); const [error,setError]=useState('');
  const c=detail.caso; const puedeEditar=!readOnly&&!['RESUELTO','CANCELADO'].includes(c.estado)&&(role==='ADMIN'||c.area_actual===role);
  const puedeContinuar=puedeEditar&&can('seguimientos.continuar'); const puedeDerivar=puedeEditar&&can('seguimientos.derivar'); const puedeResolver=puedeEditar&&can('seguimientos.resolver');
  useEffect(()=>{if(destino)getResponsablesSeguimiento(destino).then(setResponsables).catch(()=>setResponsables([]));else setResponsables([])},[destino]);
  const submit=async()=>{if(!mode||!obs.trim())return;setSaving(true);setError('');try{let d:SeguimientoDetalle;if(mode==='CONTINUAR')d=await continuarSeguimiento(c.id_caso,{area:role,canal,observacion:obs,proxima_fecha:proxima||null});else if(mode==='DERIVAR')d=await derivarSeguimiento(c.id_caso,{area:role,area_destino:destino,responsable_destino_externo:responsable?Number(responsable):null,canal,observacion:obs,proxima_fecha:proxima||null});else d=await resolverSeguimiento(c.id_caso,{area:role,canal,observacion:obs});onUpdated(d);setMode(null);setObs('');setProxima('');setDestino('');setResponsable('');}catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.')}finally{setSaving(false)}};
  return <div className="seg-modal-backdrop"><div className="seg-modal">
    <div className="seg-modal-head"><div><h2>{c.codigo} · {c.persona}</h2><small>{c.asunto}</small></div><button className="seg-close" onClick={onClose}>✕</button></div>
    {error&&<div className="seg-error">{error}</div>}
    <div className="seg-case-head"><div><small>Programa</small><strong>{c.programa}</strong></div><div><small>Área actual</small><strong>{areaLabels[c.area_actual]??c.area_actual}</strong></div><div><small>Responsable</small><strong>{c.responsable_actual??'Sin asignar'}</strong></div><div><small>Estado</small><strong>{c.estado}</strong></div><div><small>Última actividad</small><strong>{fmt(c.ultima_actividad_en)}</strong></div><div><small>Sin actividad</small><strong>{duration(c.minutos_sin_actividad)}</strong></div><div><small>Próximo seguimiento</small><strong>{fmt(c.proxima_fecha)}</strong></div><div><small>Alerta</small><span className={`seg-badge ${c.demora_nivel.toLowerCase()}`}>{c.demora_nivel}</span></div></div>
    <h3>Historial</h3><div className="seg-timeline">{detail.movimientos.map(m=><div className="seg-move" key={m.id_movimiento}><div className="seg-move-head"><strong>{areaLabels[m.area_codigo]??m.area_codigo} · {m.usuario}</strong><span className="seg-badge normal">{m.accion}</span><time>{fmt(m.creado_en)}</time></div><p>{m.observacion}</p><small>{m.canal?`Canal: ${m.canal}`:''}{m.area_destino?` · Derivado a ${areaLabels[m.area_destino]??m.area_destino}${m.responsable_destino?` (${m.responsable_destino})`:''}`:''}{m.proxima_fecha?` · Próximo: ${fmt(m.proxima_fecha)}`:''}</small></div>)}</div>
    {readOnly&&<div className="seg-empty" style={{marginTop:16}}>Gerencia consulta el historial y los tiempos, pero no modifica el caso.</div>}
    {(puedeContinuar||puedeDerivar||puedeResolver)&&<div className="seg-action-box"><div className="seg-action-tabs">{puedeContinuar&&<button className="seg-btn secondary" onClick={()=>setMode('CONTINUAR')}>Continuar</button>}{puedeDerivar&&<button className="seg-btn accent" onClick={()=>setMode('DERIVAR')}>Derivar</button>}{puedeResolver&&<button className="seg-btn success" onClick={()=>setMode('RESOLVER')}>Resolver</button>}</div>{mode&&<div className="seg-form-grid"><div className="seg-form-group"><label>Canal</label><select className="seg-select" value={canal} onChange={e=>setCanal(e.target.value)}>{canales.map(c=><option key={c}>{c}</option>)}</select></div>{mode!=='RESOLVER'&&<div className="seg-form-group"><label>Próximo seguimiento (opcional)</label><input className="seg-input" type="datetime-local" value={proxima} onChange={e=>setProxima(e.target.value)}/></div>}{mode==='DERIVAR'&&<><div className="seg-form-group"><label>Área destino</label><select className="seg-select" value={destino} onChange={e=>{setDestino(e.target.value);setResponsable('')}}><option value="">Selecciona...</option>{areasDestino.filter(a=>a!==role).map(a=><option key={a} value={a}>{areaLabels[a]}</option>)}</select></div><div className="seg-form-group"><label>Responsable</label><select className="seg-select" value={responsable} onChange={e=>setResponsable(e.target.value)}><option value="">Asignar automáticamente</option>{responsables.map(r=><option key={r.id} value={r.id}>{r.nombre}</option>)}</select></div></>}<div className="seg-form-group full"><label>{mode==='RESOLVER'?'Solución / cierre':'Observación'}</label><textarea className="seg-textarea" value={obs} onChange={e=>setObs(e.target.value)} placeholder={mode==='DERIVAR'?'Explica por qué lo estás derivando...':mode==='RESOLVER'?'Describe cómo quedó resuelto...':'Registra qué se habló o qué avanzó...'}/></div><div className="seg-form-group full"><div className="seg-actions-footer"><button className="seg-btn secondary" onClick={()=>setMode(null)}>Cancelar</button><button className="seg-btn primary" disabled={saving||!obs.trim()||(mode==='DERIVAR'&&!destino)} onClick={submit}>{saving?'Guardando...':mode==='DERIVAR'?'Confirmar derivación':mode==='RESOLVER'?'Marcar resuelto':'Guardar y continuar'}</button></div></div></div>}</div>}
  </div></div>;
}
