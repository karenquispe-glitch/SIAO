import {api} from '../../../shared/services/api'; import type {RadarPrograma} from '../../../shared/types/database'; export const getRadar=()=>api<RadarPrograma[]>('/coordinacion/radar');
