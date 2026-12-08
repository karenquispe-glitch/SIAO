import type { RoleCode } from '../../shared/types/database';
export interface AssistantContext{usuarioId:number;role:RoleCode;sedeId:number;screen:string;recordId?:number}
