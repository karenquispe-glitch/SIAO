import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ErrorMessage } from '../../../shared/components/ErrorMessage';
import {
  asignarPlantillaRequisitos, actualizarCatalogoRequisito, actualizarPlantillaRequisitos,
  crearCatalogoRequisito, crearPlantillaRequisitos, desasignarPlantillaPrograma,
  duplicarPlantillaRequisitos, getCatalogoRequisitos, getPlantillaRequisitos,
  getPlantillasRequisitos, getProgramasAdmin,
  type AdminPrograma, type CatalogoRequisito, type PlantillaPayload,
  type PlantillaRequisitoData, type PlantillaRequisitoDetalle, type PlantillaRequisitoResumen,
} from '../services/admin.service';
import '../admin.css';

type Tab='PLANTILLAS'|'CATALOGO'|'PROGRAMAS';
type Editor={id?:number;nombre:string;descripcion:string;requisitos:PlantillaRequisitoDetalle[];programas:number[]};

const defaultDetail=(id:number,orden:number):PlantillaRequisitoDetalle=>({id_requisito:id,obligatorio:true,critico:false,requiere_archivo:true,formatos_permitidos:'PDF,JPG,PNG',requiere_revision:true,orden});

export default function ProgramasRequisitos(){
  const [tab,setTab]=useState<Tab>('PLANTILLAS');
  const [plantillas,setPlantillas]=useState<PlantillaRequisitoResumen[]>([]);
  const [programas,setProgramas]=useState<AdminPrograma[]>([]);
  const [catalogo,setCatalogo]=useState<CatalogoRequisito[]>([]);
  const [editor,setEditor]=useState<Editor|null>(null);
  const [assign,setAssign]=useState<PlantillaRequisitoData|null>(null);
  const [selectedPrograms,setSelectedPrograms]=useState<number[]>([]);
  const [catNombre,setCatNombre]=useState(''); const [catDescripcion,setCatDescripcion]=useState('');
  const [error,setError]=useState(''); const [msg,setMsg]=useState(''); const [saving,setSaving]=useState(false);

  const load=async()=>{setError('');try{const [p,pr,c]=await Promise.all([getPlantillasRequisitos(),getProgramasAdmin(),getCatalogoRequisitos()]);setPlantillas(p);setProgramas(pr);setCatalogo(c)}catch(e:any){setError(e.message)}};
  useEffect(()=>{load()},[]);
  const activeCatalog=useMemo(()=>catalogo.filter(c=>c.activo),[catalogo]);

  const openNew=()=>setEditor({nombre:`Requisitos ${plantillas.length+1}`,descripcion:'',requisitos:[],programas:[]});
  const openEdit=async(id:number)=>{setError('');try{const d=await getPlantillaRequisitos(id);setEditor({id,nombre:d.plantilla.nombre,descripcion:d.plantilla.descripcion||'',requisitos:d.requisitos,programas:d.programas})}catch(e:any){setError(e.message)}};
  const toggleReq=(id:number)=>setEditor(e=>{if(!e)return e;const found=e.requisitos.find(r=>r.id_requisito===id);return {...e,requisitos:found?e.requisitos.filter(r=>r.id_requisito!==id):[...e.requisitos,defaultDetail(id,e.requisitos.length+1)]}});
  const patchReq=(id:number,patch:Partial<PlantillaRequisitoDetalle>)=>setEditor(e=>e?{...e,requisitos:e.requisitos.map(r=>r.id_requisito===id?{...r,...patch}:r)}:e);
  const saveTemplate=async()=>{if(!editor||!editor.nombre.trim()){setError('La plantilla necesita un nombre.');return}if(!editor.requisitos.length){setError('Selecciona al menos un documento para la plantilla.');return}setSaving(true);setError('');setMsg('');try{const payload:PlantillaPayload={nombre:editor.nombre.trim(),descripcion:editor.descripcion.trim()||undefined,requisitos:editor.requisitos.map((r,i)=>({...r,orden:i+1})),sincronizar_programas:!!editor.id};if(editor.id)await actualizarPlantillaRequisitos(editor.id,payload);else await crearPlantillaRequisitos(payload);setEditor(null);setMsg('Plantilla guardada correctamente.');await load()}catch(e:any){setError(e.message)}finally{setSaving(false)}};
  const duplicate=async(p:PlantillaRequisitoResumen)=>{const name=window.prompt('Nombre de la copia:',`${p.nombre} - copia`)?.trim();if(!name)return;setError('');try{await duplicarPlantillaRequisitos(p.id_plantilla,name);setMsg('Plantilla duplicada.');await load()}catch(e:any){setError(e.message)}};
  const openAssign=async(id:number)=>{setError('');try{const d=await getPlantillaRequisitos(id);setAssign(d);setSelectedPrograms(d.programas)}catch(e:any){setError(e.message)}};
  const saveAssign=async()=>{if(!assign)return;setSaving(true);setError('');try{const old=assign.programas;const removed=old.filter(id=>!selectedPrograms.includes(id));for(const id of removed)await desasignarPlantillaPrograma(assign.plantilla.id_plantilla,id);if(selectedPrograms.length)await asignarPlantillaRequisitos(assign.plantilla.id_plantilla,selectedPrograms);setAssign(null);setMsg('Asignación de programas actualizada.');await load()}catch(e:any){setError(e.message)}finally{setSaving(false)}};
  const addCatalog=async()=>{if(!catNombre.trim())return;setError('');try{await crearCatalogoRequisito({nombre:catNombre.trim(),descripcion:catDescripcion.trim()||undefined});setCatNombre('');setCatDescripcion('');setMsg('Documento agregado al catálogo.');await load()}catch(e:any){setError(e.message)}};
  const toggleCatalog=async(c:CatalogoRequisito)=>{setError('');try{await actualizarCatalogoRequisito(c.id_requisito,{activo:!c.activo});await load()}catch(e:any){setError(e.message)}};

  return <>
    <PageHeader title="Requisitos documentales" subtitle="Crea plantillas reutilizables, define qué documentos exige cada una y asígnalas a varios programas de una sola vez."/>
    {error&&<ErrorMessage message={error}/>} {msg&&<div className="admin-ok">{msg}</div>}
    <div className="admin-tabs">
      <button className={tab==='PLANTILLAS'?'active':''} onClick={()=>setTab('PLANTILLAS')}>Plantillas</button>
      <button className={tab==='CATALOGO'?'active':''} onClick={()=>setTab('CATALOGO')}>Catálogo de documentos</button>
      <button className={tab==='PROGRAMAS'?'active':''} onClick={()=>setTab('PROGRAMAS')}>Programas asignados</button>
    </div>

    {tab==='PLANTILLAS'&&<>
      <div className="admin-actions"><button className="btn btn-primary" onClick={openNew}>+ Nueva plantilla</button></div>
      <div className="admin-template-grid admin-section">{plantillas.map(p=><article className="admin-template-card" key={p.id_plantilla}>
        <div><span className={`admin-template-status ${p.activo?'on':'off'}`}>{p.activo?'ACTIVA':'INACTIVA'}</span><h3>{p.nombre}</h3><p>{p.descripcion||'Sin descripción.'}</p></div>
        <div className="admin-template-metrics"><span><strong>{p.requisitos}</strong> documentos</span><span><strong>{p.programas}</strong> programas</span></div>
        <div className="admin-actions"><button className="btn admin-btn-secondary admin-btn-small" onClick={()=>openEdit(p.id_plantilla)}>Editar</button><button className="btn admin-btn-secondary admin-btn-small" onClick={()=>duplicate(p)}>Duplicar</button><button className="btn btn-primary admin-btn-small" disabled={!p.activo||p.requisitos===0} onClick={()=>openAssign(p.id_plantilla)}>Asignar programas</button></div>
      </article>)}</div>
      {!plantillas.length&&<div className="admin-panel"><strong>Aún no hay plantillas.</strong><p className="admin-muted">Crea “Requisitos 1”, marca sus documentos y después podrás reutilizarla en todos los programas que necesites.</p></div>}
    </>}

    {tab==='CATALOGO'&&<div className="admin-split"><div className="admin-panel"><h3>Nuevo documento</h3><div className="admin-form"><label className="wide">Nombre<input value={catNombre} onChange={e=>setCatNombre(e.target.value)} placeholder="Ej. Cédula de identidad"/></label><label className="wide">Descripción<textarea value={catDescripcion} onChange={e=>setCatDescripcion(e.target.value)} placeholder="Indicaciones generales del documento"/></label></div><div className="admin-actions admin-section"><button className="btn btn-primary" onClick={addCatalog}>Agregar al catálogo</button></div></div><div className="admin-panel"><h3>Documentos disponibles</h3><div className="table-wrap"><table className="table"><thead><tr><th>Documento</th><th>Estado</th><th></th></tr></thead><tbody>{catalogo.map(c=><tr key={c.id_requisito}><td><strong>{c.nombre}</strong><br/><small>{c.descripcion||'—'}</small></td><td>{c.activo?'ACTIVO':'INACTIVO'}</td><td><button className={`btn admin-btn-small ${c.activo?'admin-btn-danger':'btn-primary'}`} onClick={()=>toggleCatalog(c)}>{c.activo?'Desactivar':'Activar'}</button></td></tr>)}</tbody></table></div></div></div>}

    {tab==='PROGRAMAS'&&<><div className="admin-warning">Los programas siguen viniendo de la base institucional. Aquí solo definimos qué plantilla documental utiliza cada uno.</div><div className="table-wrap"><table className="table"><thead><tr><th>Programa</th><th>Tipo / modalidad</th><th>Plantilla</th><th>Requisitos activos</th></tr></thead><tbody>{programas.map(p=><tr key={p.id_programa}><td><strong>{p.nombre}</strong><br/><small>{p.sede||'—'}</small></td><td>{p.tipo}<br/><small>{p.modalidad}</small></td><td>{p.plantilla?<span className="admin-role-chip">{p.plantilla}</span>:<span className="admin-muted">Configuración manual / sin plantilla</span>}</td><td>{p.requisitos}</td></tr>)}</tbody></table></div></>}

    {editor&&<div className="admin-modal-backdrop"><div className="admin-modal wide"><div className="admin-modal-head"><div><h2>{editor.id?'Editar plantilla':'Nueva plantilla'}</h2><small>Marca los documentos que serán parámetro para los programas asignados.</small></div><button onClick={()=>setEditor(null)}>✕</button></div>
      <div className="admin-form"><label>Nombre<input value={editor.nombre} onChange={e=>setEditor({...editor,nombre:e.target.value})}/></label><label>Descripción<input value={editor.descripcion} onChange={e=>setEditor({...editor,descripcion:e.target.value})} placeholder="Opcional"/></label></div>
      {editor.id&&editor.programas.length>0&&<div className="admin-warning">Esta plantilla está asignada a <strong>{editor.programas.length}</strong> programa(s). Al guardar, los cambios se sincronizarán con esos programas.</div>}
      <div className="admin-requirement-picker admin-section">{activeCatalog.map(c=>{const r=editor.requisitos.find(x=>x.id_requisito===c.id_requisito);return <div className={`admin-requirement-item ${r?'selected':''}`} key={c.id_requisito}><label className="admin-requirement-main"><input type="checkbox" checked={!!r} onChange={()=>toggleReq(c.id_requisito)}/><span><strong>{c.nombre}</strong><small>{c.descripcion||'Documento del catálogo'}</small></span></label>{r&&<div className="admin-requirement-options"><label><input type="checkbox" checked={r.obligatorio} onChange={e=>patchReq(c.id_requisito,{obligatorio:e.target.checked})}/> Obligatorio</label><label><input type="checkbox" checked={r.critico} onChange={e=>patchReq(c.id_requisito,{critico:e.target.checked})}/> Crítico</label><label><input type="checkbox" checked={r.requiere_revision} onChange={e=>patchReq(c.id_requisito,{requiere_revision:e.target.checked})}/> Requiere revisión</label></div>}</div>})}</div>
      <div className="admin-modal-actions"><button className="btn admin-btn-secondary" onClick={()=>setEditor(null)}>Cancelar</button><button className="btn btn-primary" disabled={saving} onClick={saveTemplate}>{saving?'Guardando...':'Guardar plantilla'}</button></div>
    </div></div>}

    {assign&&<div className="admin-modal-backdrop"><div className="admin-modal wide"><div className="admin-modal-head"><div><h2>Asignar “{assign.plantilla.nombre}”</h2><small>Una misma plantilla puede utilizarse en todos los programas que selecciones.</small></div><button onClick={()=>setAssign(null)}>✕</button></div>
      <div className="admin-warning">Si un programa ya utiliza otra plantilla, esta selección la reemplazará como configuración documental activa. Los documentos históricos no se eliminan.</div>
      <div className="admin-program-picker">{programas.map(p=><label key={p.id_programa} className={selectedPrograms.includes(p.id_programa)?'selected':''}><input type="checkbox" checked={selectedPrograms.includes(p.id_programa)} onChange={()=>setSelectedPrograms(x=>x.includes(p.id_programa)?x.filter(i=>i!==p.id_programa):[...x,p.id_programa])}/><span><strong>{p.nombre}</strong><small>{p.tipo} · {p.modalidad}{p.plantilla&&p.id_plantilla!==assign.plantilla.id_plantilla?` · Actualmente: ${p.plantilla}`:''}</small></span></label>)}</div>
      <div className="admin-modal-actions"><button className="btn admin-btn-secondary" onClick={()=>setAssign(null)}>Cancelar</button><button className="btn btn-primary" disabled={saving} onClick={saveAssign}>{saving?'Aplicando...':'Guardar asignación'}</button></div>
    </div></div>}
  </>;
}
