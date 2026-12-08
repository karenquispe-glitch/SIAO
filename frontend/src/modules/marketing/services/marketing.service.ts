import { api } from '../../../shared/services/api';
import type { InscripcionResumen } from '../../../shared/types/database';

export interface ProgramaCatalogo {
  id_programa: number;
  nombre: string;
  tipo: string;
  modalidad: string;
}

export interface CatalogosMarketing {
  programas: ProgramaCatalogo[];
  procedencias: string[];
  canales: string[];
}

export interface NuevaInscripcionMarketing {
  nombres: string;
  apellidos: string;
  ci?: string;
  correo?: string;
  telefono: string;
  id_programa_externo: number;
  fecha_registro: string;
  procedencia: string;
  canal: string;
  observacion_inicial?: string;
}

export interface RegistroCreadoResponse {
  message: string;
  registro: {
    id_registro: number;
    id_inscripcion_externa?: number | null;
    estado_vinculacion: string;
    estado_documental: string;
  };
}

export const getCatalogosMarketing = () =>
  api<CatalogosMarketing>('/marketing/catalogos');

export const getMisInscripciones = () =>
  api<InscripcionResumen[]>('/marketing/inscripciones');

export const registrarInscripcion = (data: NuevaInscripcionMarketing) =>
  api<RegistroCreadoResponse>('/marketing/inscripciones', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const getMisResultados = () =>
  api<Record<string, number>>('/marketing/resultados');
