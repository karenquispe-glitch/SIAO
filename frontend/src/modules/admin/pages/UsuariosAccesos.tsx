import { useEffect, useMemo, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { ErrorMessage } from '../../../shared/components/ErrorMessage';
import {
  cambiarAccesoEstudiante,
  cambiarAccesoUsuario,
  cambiarRolUsuario,
  establecerRolPrincipal,
  getEstudiantesAdmin,
  getRolesAdmin,
  getUsuariosAdmin,
  habilitarAccesoUsuario,
  habilitarEstudiante,
  type AdminEstudiante,
  type AdminRol,
  type AdminUsuario,
} from '../services/admin.service';
import '../admin.css';

type Tab = 'PERSONAL' | 'ESTUDIANTES';

export default function UsuariosAccesos() {
  const [tab,setTab]=useState<Tab>('PERSONAL');
  const [users,setUsers]=useState<AdminUsuario[]>([]);
  const [students,setStudents]=useState<AdminEstudiante[]>([]);
  const [roles,setRoles]=useState<AdminRol[]>([]);
  const [selected,setSelected]=useState<AdminUsuario|null>(null);
  const [error,setError]=useState(''); const [msg,setMsg]=useState('');

  const rolesInternos=useMemo(()=>roles.filter(r=>r.activo&&r.codigo!=='ESTUDIANTE'),[roles]);

  const load=async()=>{
    setError('');
    try{
      const [u,r,e]=await Promise.all([getUsuariosAdmin(),getRolesAdmin(),getEstudiantesAdmin()]);
      setUsers(u);setRoles(r);setStudents(e);
      if(selected){const updated=u.find(x=>x.id_usuario===selected.id_usuario);if(updated)setSelected(updated)}
    }catch(e:any){setError(e.message)}
  };
  useEffect(()=>{load()},[]);

  const run=async(fn:()=>Promise<unknown>)=>{setError('');setMsg('');try{await fn();setMsg('Cambio guardado.');await load()}catch(e:any){setError(e.message)}};
  const tempPassword=(label:string)=>window.prompt(`Contraseña temporal para ${label} (mínimo 8 caracteres):`, 'Demo123!')?.trim()||'';

  return <>
    <PageHeader title="Usuarios y accesos" subtitle="Asigna uno o varios roles al personal y habilita el Portal para estudiantes sin modificar los datos institucionales."/>
    {error&&<ErrorMessage message={error}/>} {msg&&<div className="admin-ok">{msg}</div>}

    <div className="admin-tabs">
      <button className={tab==='PERSONAL'?'active':''} onClick={()=>setTab('PERSONAL')}>Personal interno</button>
      <button className={tab==='ESTUDIANTES'?'active':''} onClick={()=>setTab('ESTUDIANTES')}>Portal estudiantes</button>
    </div>

    {tab==='PERSONAL'&&<div className="table-wrap"><table className="table"><thead><tr><th>Usuario</th><th>Cargo / sede</th><th>Acceso SIAO</th><th>Roles</th><th></th></tr></thead><tbody>{users.map(u=><tr key={u.id_usuario}>
      <td><strong>{u.nombre}</strong><br/><small>{u.correo}</small></td>
      <td>{u.cargo||'—'}<br/><small>{u.sede||'—'}</small></td>
      <td>{u.tiene_credencial?<button className={`btn admin-btn-small ${u.acceso_siao?'admin-btn-danger':'btn-primary'}`} onClick={()=>run(()=>cambiarAccesoUsuario(u.id_usuario,!u.acceso_siao))}>{u.acceso_siao?'Desactivar':'Activar'}</button>:<button className="btn btn-primary admin-btn-small" onClick={()=>{const p=tempPassword(u.nombre);if(p)run(()=>habilitarAccesoUsuario(u.id_usuario,p))}}>Habilitar acceso</button>}</td>
      <td><div className="admin-role-list">{u.roles.filter(r=>r.asignacion_activa).length?u.roles.filter(r=>r.asignacion_activa).map(r=><span key={r.codigo} className="admin-role-chip">{r.nombre}{r.es_principal?' ★':''}</span>):<span className="admin-muted">Sin roles</span>}</div></td>
      <td><button className="btn admin-btn-secondary admin-btn-small" onClick={()=>setSelected(u)}>Gestionar roles</button></td>
    </tr>)}</tbody></table></div>}

    {tab==='ESTUDIANTES'&&<><div className="admin-warning">El estudiante no recibe roles internos. Al habilitar su acceso usa automáticamente el rol <strong>Portal Estudiante</strong> y solo consulta sus propios datos.</div><div className="table-wrap"><table className="table"><thead><tr><th>Estudiante</th><th>CI</th><th>Contacto</th><th>Portal</th></tr></thead><tbody>{students.map(s=><tr key={s.id_estudiante}><td><strong>{s.nombre}</strong><br/><small>{s.correo||'—'}</small></td><td>{s.ci||'—'}</td><td>{s.telefono||'—'}</td><td>{s.tiene_credencial?<button className={`btn admin-btn-small ${s.acceso_portal?'admin-btn-danger':'btn-primary'}`} onClick={()=>run(()=>cambiarAccesoEstudiante(s.id_estudiante,!s.acceso_portal))}>{s.acceso_portal?'Desactivar portal':'Activar portal'}</button>:<button className="btn btn-primary admin-btn-small" onClick={()=>{const p=tempPassword(s.nombre);if(p)run(()=>habilitarEstudiante(s.id_estudiante,p))}}>Habilitar portal</button>}</td></tr>)}</tbody></table></div></>}

    {selected&&<div className="admin-modal-backdrop"><div className="admin-modal"><div className="admin-modal-head"><div><h2>{selected.nombre}</h2><small>{selected.correo}</small></div><button onClick={()=>setSelected(null)}>✕</button></div>
      <p className="admin-muted">Puedes asignarle varios roles. La estrella indica cuál se abrirá por defecto al iniciar sesión.</p>
      <div className="admin-role-manager">{rolesInternos.map(r=>{const a=selected.roles.find(x=>x.codigo===r.codigo);const assigned=!!a?.asignacion_activa;return <div className="admin-role-row" key={r.codigo}><label><input type="checkbox" checked={assigned} onChange={()=>run(()=>cambiarRolUsuario(selected.id_usuario,r.codigo,!assigned))}/><span><strong>{r.nombre}</strong><small>{r.descripcion||r.codigo}</small></span></label><button disabled={!assigned||a?.es_principal} className="btn admin-btn-small admin-btn-secondary" onClick={()=>run(()=>establecerRolPrincipal(selected.id_usuario,r.codigo))}>{a?.es_principal?'★ Principal':'Hacer principal'}</button></div>})}</div>
      <div className="admin-modal-actions"><button className="btn admin-btn-secondary" onClick={()=>setSelected(null)}>Cerrar</button></div>
    </div></div>}
  </>;
}
