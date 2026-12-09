import { api } from '../../../shared/services/api';
export const getPortal=()=>api<any>('/portal/me');
export const subirDocumento=(id:number,archivo:File)=>{const f=new FormData();f.append('archivo',archivo);return api(`/portal/documentos/${id}`,{method:'POST',body:f})};
export const enviarDocumentosRevision=()=>api('/portal/documentos/enviar-revision',{method:'POST'});
export const subirComprobante=(archivo:File,data:{monto?:string;fecha_pago?:string;referencia?:string;observacion?:string})=>{const f=new FormData();f.append('archivo',archivo);Object.entries(data).forEach(([k,v])=>{if(v)f.append(k,v)});return api('/portal/comprobantes',{method:'POST',body:f})};
async function abrir(path:string){const base=import.meta.env.VITE_API_URL||'http://127.0.0.1:8000/api';const token=localStorage.getItem('siao_token');const r=await fetch(`${base}${path}`,{headers:{Authorization:`Bearer ${token}`,Accept:'*/*'}});if(!r.ok){const d=await r.json().catch(()=>({}));throw new Error(d.message||`HTTP ${r.status}`)}const b=await r.blob();const u=URL.createObjectURL(b);window.open(u,'_blank','noopener,noreferrer');setTimeout(()=>URL.revokeObjectURL(u),60000)}
export const abrirDocumento=(id:number)=>abrir(`/portal/documentos/archivo/${id}`);
export const abrirComprobante=(id:number)=>abrir(`/portal/comprobantes/${id}/archivo`);
