import {api} from '../../../shared/services/api'; export const getCasos=()=>api<any[]>('/contabilidad/casos');
