import { api } from '../../shared/services/api';
import type { AssistantContext } from '../context/assistantContext';

export interface AssistantSource { id:number; titulo:string; categoria:string }
export interface AssistantResponse {
  answer:string; mode:'IA'|'BASE_CONOCIMIENTO'|'BASE_CONOCIMIENTO_FALLBACK'; model?:string|null;
  sources:AssistantSource[]; warning?:string;
}

export function askAssistant(message:string,context:AssistantContext){
  return api<AssistantResponse>('/ai/assistant',{method:'POST',body:JSON.stringify({message,context})});
}
