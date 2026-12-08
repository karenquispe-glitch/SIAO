import { api } from '../../../shared/services/api';

export const solicitarCredenciales = (inscripcionId: number) =>
  api(`/marketing/inscripciones/${inscripcionId}/credenciales`, { method: 'POST' });
