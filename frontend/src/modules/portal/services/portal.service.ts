import { api } from '../../../shared/services/api';
export const getPortal = () => api<any>('/portal/me');
