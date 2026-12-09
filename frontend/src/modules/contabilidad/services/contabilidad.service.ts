import { api } from '../../../shared/services/api';

export const getInicioFinanciero=()=>api<any>('/contabilidad/inicio');
export const getEstadoFinanciero=()=>api<any[]>('/contabilidad/estado');
export const getCasos=()=>api<any[]>('/contabilidad/casos');
export const actualizarCaso=(id:number,estado:string)=>api(`/contabilidad/casos/${id}`,{method:'PUT',body:JSON.stringify({estado})});
export const getAlertasFinancieras=()=>api<any[]>('/contabilidad/alertas');
export const getRiesgosFinancieros=()=>api<any[]>('/contabilidad/riesgos');
export const getComprobantes=()=>api<any[]>('/contabilidad/comprobantes');
export const revisarComprobante=(id:number,resultado:'VALIDADO'|'OBSERVADO',motivo?:string)=>api(`/contabilidad/comprobantes/${id}/revisar`,{method:'POST',body:JSON.stringify({resultado,motivo})});

async function abrir(path:string){
  const base=import.meta.env.VITE_API_URL||'http://127.0.0.1:8000/api';
  const token=localStorage.getItem('siao_token');
  const r=await fetch(`${base}${path}`,{headers:{Authorization:`Bearer ${token}`,Accept:'*/*'}});
  if(!r.ok){const d=await r.json().catch(()=>({}));throw new Error(d.message||`HTTP ${r.status}`)}
  const blob=await r.blob(); const url=URL.createObjectURL(blob); window.open(url,'_blank','noopener,noreferrer'); setTimeout(()=>URL.revokeObjectURL(url),60000);
}
export const abrirComprobante=(id:number)=>abrir(`/contabilidad/comprobantes/${id}/archivo`);
