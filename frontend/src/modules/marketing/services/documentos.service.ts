import { api } from '../../../shared/services/api';
import type { DocumentoDetalle, OrigenRegistro } from '../../../shared/types/database';

export const getDocumentos = (origen: OrigenRegistro, id: number) =>
  api<DocumentoDetalle[]>(`/marketing/registros/${origen}/${id}/documentos`);

export const subirDocumento = (
  origen: OrigenRegistro,
  id: number,
  requisitoId: number,
  archivo: File,
) => {
  const form = new FormData();
  form.append('archivo', archivo);

  return api<DocumentoDetalle[]>(
    `/marketing/registros/${origen}/${id}/documentos/${requisitoId}`,
    {
      method: 'POST',
      body: form,
    },
  );
};

export const enviarARevision = (origen: OrigenRegistro, id: number) =>
  api<{ message: string; estado: string }>(
    `/marketing/registros/${origen}/${id}/enviar-revision`,
    { method: 'POST', body: JSON.stringify({}) },
  );
