import {useEffect,useRef,useState} from 'react';
import {useLocation} from 'react-router-dom';
import {useSession} from '../../core/session/SessionContext';
import {askAssistant,type AssistantResponse} from '../services/assistant.service';

type Msg={from:'user'|'assistant';text:string;meta?:AssistantResponse};

export function Assistant(){
  const [open,setOpen]=useState(false);
  const [input,setInput]=useState('');
  const [busy,setBusy]=useState(false);
  const [messages,setMessages]=useState<Msg[]>([{from:'assistant',text:'Hola. Soy el Asistente SIAO. Puedo orientarte usando la Base de conocimiento autorizada para tu rol.'}]);
  const {role,usuarioId,sedeId}=useSession();
  const loc=useLocation();
  const endRef=useRef<HTMLDivElement|null>(null);
  useEffect(()=>{endRef.current?.scrollIntoView({behavior:'smooth'})},[messages,busy]);

  const send=async()=>{
    const text=input.trim(); if(!text||busy||!role)return;
    setInput(''); setMessages(m=>[...m,{from:'user',text}]); setBusy(true);
    try{
      const r=await askAssistant(text,{usuarioId,role,sedeId:sedeId??0,screen:loc.pathname});
      setMessages(m=>[...m,{from:'assistant',text:r.answer,meta:r}]);
    }catch(e:any){setMessages(m=>[...m,{from:'assistant',text:e.message||'No fue posible consultar el asistente.'}])}
    finally{setBusy(false)}
  };

  return <>
    <button className="ai-button" onClick={()=>setOpen(v=>!v)}>✦ Asistente SIAO</button>
    {open&&<div className="ai-panel ai-chat">
      <div className="ai-chat-head"><div><strong>Asistente SIAO</strong><small>{role} · {loc.pathname}</small></div><button onClick={()=>setOpen(false)}>×</button></div>
      <div className="ai-messages">
        {messages.map((m,i)=><div key={i} className={`ai-message ${m.from}`}>
          <div>{m.text}</div>
          {m.meta&&<small>{m.meta.mode==='IA'?`IA · ${m.meta.model||'modelo configurado'}`:'Base de conocimiento'}{m.meta.sources?.length?` · ${m.meta.sources.map(s=>s.titulo).join(', ')}`:''}</small>}
          {m.meta?.warning&&<small className="ai-warning">{m.meta.warning}</small>}
        </div>)}
        {busy&&<div className="ai-message assistant">Consultando…</div>}
        <div ref={endRef}/>
      </div>
      <div className="ai-compose"><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}} placeholder="Escribe tu consulta…"/><button onClick={send} disabled={busy||!input.trim()}>Enviar</button></div>
      <small className="ai-foot">Las respuestas institucionales se apoyan en la Base de conocimiento autorizada.</small>
    </div>}
  </>;
}
