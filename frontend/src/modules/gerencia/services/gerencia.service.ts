import { api } from '../../../shared/services/api';

export type Nivel = 'BAJA' | 'MEDIA' | 'ALTA' | 'CRITICA' | 'NORMAL' | 'ATENCION' | 'REVISAR' | 'ALTO' | 'MEDIO';

export interface ResumenGerencia {
  indicadores: {
    inscripciones_activas: number;
    expedientes_completos: number;
    pendientes_revision: number;
    documentacion_observada: number;
    credenciales_pendientes: number;
    alertas_criticas: number;
  };
  atencion: Array<{ nivel: string; titulo: string; detalle: string; ruta: string }>;
  areas: Array<{ area: string; cantidad: number; detalle: string; estado: string }>;
}

export interface CuelloBotella {
  tipo: string;
  titulo: string;
  cantidad: number;
  severidad: string;
  detalle: string;
  items?: Array<{ nombre: string; total: number }>;
}

export interface AlertaEstrategica {
  id_alerta: number;
  tipo: string;
  titulo: string;
  detalle: string | null;
  severidad: string;
  estado: string;
  creada_en: string;
  estudiante?: string;
  programa?: string;
}

export interface RiesgoGerencia {
  tipo: string;
  nivel: string;
  sujeto: string;
  programa: string;
  motivos: string[];
}

export interface IndicadoresGerencia {
  por_programa: Array<{ id_programa: number; programa: string; inscripciones: number; completas: number; observadas: number; en_revision: number }>;
  estados_documentales: Array<{ estado: string; total: number }>;
  credenciales: Array<{ estado: string; total: number }>;
  finanzas: Array<{ estado: string; total: number; saldo_total: string | number }>;
}

export const getResumen = () => api<ResumenGerencia>('/gerencia/resumen');
export const getCuellos = () => api<CuelloBotella[]>('/gerencia/cuellos-botella');
export const getAlertas = () => api<AlertaEstrategica[]>('/gerencia/alertas');
export const getRiesgos = () => api<RiesgoGerencia[]>('/gerencia/riesgos');
export const getIndicadores = (params: Record<string, string> = {}) => {
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => Boolean(v))).toString();
  return api<IndicadoresGerencia>(`/gerencia/indicadores${qs ? `?${qs}` : ''}`);
};
