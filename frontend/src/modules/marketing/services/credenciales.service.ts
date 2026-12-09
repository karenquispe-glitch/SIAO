import { api } from '../../../shared/services/api';
import type { OrigenRegistro } from '../../../shared/types/database';

export const solicitarCredenciales = (origen: OrigenRegistro, id: number) =>
  api(`/marketing/registros/${origen}/${id}/credenciales`, { method: 'POST' });
