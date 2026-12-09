import {useEffect,useMemo,useState} from 'react';
import {PageHeader} from '../../../shared/components/PageHeader';
import {getProgramasModulos,type ProgramaAcademico,type ModuloAcademico} from '../services/coordinacion.service';
import {exportarXlsx} from '../utils/exportarVisorExcel';
import '../coordinacion.css';

type Fila={programa:ProgramaAcademico;modulo:ModuloAcademico};

const fecha=(v?:string)=>v?new Date(`${v}T00:00:00`).toLocaleDateString('es-BO'):'—';
const diasParaInicio=(v?:string)=>{if(!v)return null;const hoy=new Date();hoy.setHours(0,0,0,0);const inicio=new Date(`${v}T00:00:00`);return Math.round((inicio.getTime()-hoy.getTime())/86400000)};
const estadoCredencial=(s:string)=>['CREDENCIALES_ENVIADAS','ENTREGADO'].includes(s)?'CREDENCIALES ENVIADAS':s.split('_').join(' ');
const alerta=(p:ProgramaAcademico,m:ModuloAcademico)=>{
  if(!p.activo || p.estado_programa==='BAJA') return {nivel:'baja',texto:'Programa dado de baja'};
  const dias=diasParaInicio(m.fecha_inicio);
  if((m.estado_modulo==='EN_CURSO'||m.estado_modulo==='PROXIMO')&&!m.docente) return {nivel:'critica',texto:'Falta docente'};
  if(['CREDENCIALES_ENVIADAS','ENTREGADO'].includes(m.estado_usuario_docente)) return {nivel:'ok',texto:'Credenciales enviadas'};
  if(dias===0 && m.docente) return {nivel:'critica',texto:'Enviar credenciales HOY'};
  if(dias===1 && m.docente) return {nivel:'alta',texto:'Enviar credenciales hoy'};
  if(m.docente && ['SIN_SOLICITAR','RECHAZADO'].includes(m.estado_usuario_docente) && ['EN_CURSO','PROXIMO','PROGRAMADO'].includes(m.estado_modulo)) return {nivel:'alta',texto:'Docente sin usuario'};
  if(m.estado_usuario_docente==='PENDIENTE') return {nivel:'media',texto:'Usuario solicitado'};
  if(['CREADO','ENVIADO_COORDINACION'].includes(m.estado_usuario_docente)) return {nivel:'media',texto:'Credenciales listas para enviar'};
  return {nivel:'ok',texto:'Sin pendiente crítico'};
};

export default function ControlAcademico(){
  const [programas,setProgramas]=useState<ProgramaAcademico[]>([]),[error,setError]=useState(''),[q,setQ]=useState(''),[estadoPrograma,setEstadoPrograma]=useState('VIGENTES'),[estadoModulo,setEstadoModulo]=useState('TODOS');
  useEffect(()=>{getProgramasModulos().then(setProgramas).catch(e=>setError(e.message))},[]);
  const filas=useMemo<Fila[]>(()=>programas.flatMap(programa=>programa.modulos.map(modulo=>({programa,modulo}))).filter(({programa,modulo})=>{
    const text=`${programa.programa} ${programa.tipo} ${modulo.modulo} ${modulo.docente||''}`.toLowerCase();
    if(q && !text.includes(q.toLowerCase())) return false;
    if(estadoPrograma==='VIGENTES' && (!programa.activo||programa.estado_programa==='BAJA')) return false;
    if(estadoPrograma==='BAJA' && programa.activo&&programa.estado_programa!=='BAJA') return false;
    if(estadoModulo!=='TODOS' && modulo.estado_modulo!==estadoModulo) return false;
    return true;
  }),[programas,q,estadoPrograma,estadoModulo]);
  const resumen=useMemo(()=>({programas:programas.filter(p=>p.activo&&p.estado_programa!=='BAJA').length,modulos:filas.length,sinDocente:filas.filter(x=>alerta(x.programa,x.modulo).texto==='Falta docente').length,sinUsuario:filas.filter(x=>alerta(x.programa,x.modulo).texto==='Docente sin usuario').length}),[programas,filas]);
  const exportar=()=>{
    const encabezados=['Programa','Tipo','Modalidad','Módulo','Inicio','Fin','Docente','Correo docente','Usuario docente','Estado módulo','Atención'];
    const datos=filas.map(({programa:p,modulo:m})=>[p.programa,p.tipo,p.modalidad,m.modulo,fecha(m.fecha_inicio),fecha(m.fecha_fin),m.docente||'SIN DOCENTE',m.docente_correo||'',estadoCredencial(m.estado_usuario_docente),m.estado_modulo.split('_').join(' '),alerta(p,m).texto]);
    exportarXlsx(`SIAO_Visor_Academico_${new Date().toISOString().slice(0,10)}`,encabezados,datos);
  };
  return <>
    <PageHeader title="Visor Académico" subtitle="Vista tipo planilla para revisar programas, módulos, fechas, docentes, usuarios y pendientes en una sola pantalla."/>
    {error&&<div className="error">{error}</div>}
    <div className="coord-grid coord-visor-kpis">
      <div className="card coord-kpi"><small>Programas vigentes</small><div className="metric">{resumen.programas}</div></div>
      <div className="card coord-kpi"><small>Módulos visibles</small><div className="metric">{resumen.modulos}</div></div>
      <div className="card coord-kpi"><small>Falta docente</small><div className="metric">{resumen.sinDocente}</div></div>
      <div className="card coord-kpi"><small>Docentes sin usuario</small><div className="metric">{resumen.sinUsuario}</div></div>
    </div>
    <div className="coord-toolbar card coord-visor-toolbar">
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar programa, módulo o docente…"/>
      <select value={estadoPrograma} onChange={e=>setEstadoPrograma(e.target.value)}><option value="VIGENTES">Programas vigentes</option><option value="TODOS">Todos</option><option value="BAJA">Dados de baja</option></select>
      <select value={estadoModulo} onChange={e=>setEstadoModulo(e.target.value)}><option value="TODOS">Todos los módulos</option><option value="EN_CURSO">En curso</option><option value="PROXIMO">Próximos</option><option value="PROGRAMADO">Programados</option><option value="FINALIZADO">Finalizados</option></select>
      <button className="btn btn-outline coord-export" onClick={exportar} disabled={filas.length===0}>Exportar Excel</button>
      <span className="coord-muted">{filas.length} filas</span>
    </div>
    <div className="coord-sheet-wrap">
      <table className="coord-sheet">
        <thead><tr><th>Programa</th><th>Tipo</th><th>Módulo</th><th>Inicio</th><th>Fin</th><th>Docente</th><th>Usuario docente</th><th>Estado módulo</th><th>Atención</th></tr></thead>
        <tbody>{filas.map(({programa:p,modulo:m})=>{const a=alerta(p,m);return <tr key={`${p.id_programa}-${m.id_modulo}`} className={!p.activo||p.estado_programa==='BAJA'?'coord-row-baja':''}>
          <td className="coord-sheet-program"><b>{p.programa}</b><small>{p.modalidad}</small></td><td>{p.tipo}</td><td><b>{m.modulo}</b></td><td>{fecha(m.fecha_inicio)}</td><td>{fecha(m.fecha_fin)}</td><td>{m.docente||<span className="coord-missing">SIN DOCENTE</span>}</td><td><span className={`coord-pill ${m.estado_usuario_docente.toLowerCase()}`}>{estadoCredencial(m.estado_usuario_docente)}</span></td><td><span className={`coord-pill ${m.estado_modulo.toLowerCase()}`}>{m.estado_modulo.split('_').join(' ')}</span></td><td><span className={`coord-attention ${a.nivel}`}>{a.texto}</span></td>
        </tr>})}</tbody>
      </table>
      {filas.length===0&&<div className="coord-empty">No hay módulos que coincidan con los filtros.</div>}
    </div>
  </>;
}
