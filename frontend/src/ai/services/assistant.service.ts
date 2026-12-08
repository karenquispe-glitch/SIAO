import { api } from '../../shared/services/api'; import type { AssistantContext } from '../context/assistantContext';
export function askAssistant(message:string,context:AssistantContext){return api<{answer:string}>('/ai/assistant',{method:'POST',body:JSON.stringify({message,context})});}
