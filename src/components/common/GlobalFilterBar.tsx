import React, { useState } from 'react';
import { 
  Filter, 
  RotateCcw, 
  Save, 
  ArrowLeftRight, 
  Download, 
  Database, 
  CheckCircle2, 
  AlertTriangle,
  ChevronDown
} from 'lucide-react';
import { GlobalFilters } from '../../types/management';

interface GlobalFilterBarProps {
  filters: GlobalFilters;
  onApplyFilters: (updated: GlobalFilters) => void;
  onResetFilters: () => void;
  onOpenPeriodComparator: () => void;
  onExportReport: () => void;
  lastUpdated: string;
  dataSource: string;
  syncStatus: string;
}

export const GlobalFilterBar: React.FC<GlobalFilterBarProps> = ({
  filters,
  onApplyFilters,
  onResetFilters,
  onOpenPeriodComparator,
  onExportReport,
  lastUpdated,
  dataSource,
  syncStatus,
}) => {
  const [localFilters, setLocalFilters] = useState<GlobalFilters>({ ...filters });
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [savedViews, setSavedViews] = useState<string[]>(['Vista por Defecto (Todas las Sedes)', 'Vista Riesgo Alto - 2026-I']);
  const [savedViewMessage, setSavedViewMessage] = useState<string | null>(null);

  const handleChange = (field: keyof GlobalFilters, value: any) => {
    setLocalFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApply = () => {
    onApplyFilters(localFilters);
  };

  const handleReset = () => {
    const defaultFilters: GlobalFilters = {
      dateStart: '2026-07-01',
      dateEnd: '2026-07-31',
      gestion: '2026-I',
      month: 'Julio',
      sede: 'Todas',
      programa: 'Todos',
      modalidad: 'Todas',
      area: 'Todas',
      responsable: 'Todos',
      estadoEstudiante: 'Todos',
      etapaProceso: 'Todas',
      nivelRiesgo: 'Todos',
      tipoAlerta: 'Todas',
      comparePeriod: false,
    };
    setLocalFilters(defaultFilters);
    onResetFilters();
  };

  const handleSaveView = () => {
    const name = `Vista Guardada (${localFilters.sede} / ${localFilters.programa})`;
    setSavedViews((prev) => [...prev, name]);
    setSavedViewMessage('Vista guardada en preferencias de gerencia ESAM.');
    setTimeout(() => setSavedViewMessage(null), 3000);
  };

  const hasActiveFilters = 
    localFilters.sede !== 'Todas' || 
    localFilters.programa !== 'Todos' || 
    localFilters.nivelRiesgo !== 'Todos' ||
    localFilters.modalidad !== 'Todas' ||
    localFilters.estadoEstudiante !== 'Todos';

  return (
    <div className="bg-[#0E1B3A] text-[#F8FAFC] border-b border-[#2D4F7D] shadow-sm transition-all select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        
        {/* Sync & Source Information Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-[#2D4F7D] text-xs">
          <div className="flex flex-wrap items-center gap-3 text-[#D9E1EC]">
            <span className="flex items-center gap-1.5 font-medium text-[#F8FAFC]">
              <Database className="w-3.5 h-3.5 text-[#F0DD00]" />
              Fuente: <strong className="text-white">{dataSource}</strong>
            </span>
            <span className="text-[#2D4F7D]">|</span>
            <span className="flex items-center gap-1 text-[#16A34A] bg-[#16A34A]/10 px-2 py-0.5 rounded border border-[#16A34A]/30 font-medium">
              <CheckCircle2 className="w-3 h-3 text-[#16A34A]" />
              {syncStatus} ({lastUpdated})
            </span>
            {hasActiveFilters && (
              <span className="flex items-center gap-1 text-[#F59E0B] bg-[#F59E0B]/10 px-2 py-0.5 rounded border border-[#F59E0B]/30 font-medium">
                <AlertTriangle className="w-3 h-3 text-[#F59E0B]" />
                Filtros aplicados: Subconjunto personalizado.
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {savedViewMessage && (
              <span className="text-xs text-[#16A34A] font-bold">{savedViewMessage}</span>
            )}
            <button
              onClick={onOpenPeriodComparator}
              className="px-2.5 py-1 text-xs font-semibold bg-[#1D395D] hover:bg-[#2D4F7D] text-[#F8FAFC] border border-[#2D4F7D] rounded-lg transition-all flex items-center gap-1.5"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#F0DD00]" />
              Comparar Periodos
            </button>
            <button
              onClick={onExportReport}
              className="px-2.5 py-1 text-xs font-semibold bg-[#1D395D] hover:bg-[#2D4F7D] text-white border border-[#2D4F7D] rounded-lg transition-all flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#F0DD00]" />
              Exportar Reporte
            </button>
          </div>
        </div>

        {/* Primary Filter Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {/* Gestión */}
          <div>
            <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Gestión / Periodo</label>
            <select
              value={localFilters.gestion}
              onChange={(e) => handleChange('gestion', e.target.value)}
              className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
            >
              <option value="2026-I">2026-I (Actual)</option>
              <option value="2025-II">2025-II</option>
              <option value="2025-I">2025-I</option>
            </select>
          </div>

          {/* Sede / Campus */}
          <div>
            <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Sede Institucional</label>
            <select
              value={localFilters.sede}
              onChange={(e) => handleChange('sede', e.target.value)}
              className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
            >
              <option value="Todas">Todas las Sedes</option>
              <option value="Santa Cruz Central">Santa Cruz Central</option>
              <option value="La Paz Central">La Paz Central</option>
              <option value="La Paz Sucursal">La Paz Sucursal</option>
              <option value="El Alto">El Alto</option>
            </select>
          </div>

          {/* Programa Académico */}
          <div>
            <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Programa Académico</label>
            <select
              value={localFilters.programa}
              onChange={(e) => handleChange('programa', e.target.value)}
              className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium truncate"
            >
              <option value="Todos">Todos los Programas</option>
              <option value="Maestría en Administración de Empresas (MBA)">Maestría en Administración de Empresas (MBA)</option>
              <option value="Diplomado en Docencia Universitaria & EdTech">Diplomado en Docencia Universitaria & EdTech</option>
              <option value="Maestría en Finanzas Corporativas">Maestría en Finanzas Corporativas</option>
              <option value="Diplomado en Marketing Digital & E-commerce">Diplomado en Marketing Digital & E-commerce</option>
              <option value="Maestría en Gestión Pública & Gobernanza">Maestría en Gestión Pública & Gobernanza</option>
            </select>
          </div>

          {/* Modality */}
          <div>
            <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Modalidad</label>
            <select
              value={localFilters.modalidad}
              onChange={(e) => handleChange('modalidad', e.target.value)}
              className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
            >
              <option value="Todas">Todas las Modalidades</option>
              <option value="Presencial">Presencial</option>
              <option value="Semi-presencial">Semi-presencial</option>
              <option value="Virtual">Virtual</option>
            </select>
          </div>

          {/* Risk Level */}
          <div>
            <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Nivel de Riesgo</label>
            <select
              value={localFilters.nivelRiesgo}
              onChange={(e) => handleChange('nivelRiesgo', e.target.value)}
              className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
            >
              <option value="Todos">Todos los Niveles</option>
              <option value="Bajo">Bajo (0-24 pts)</option>
              <option value="Medio">Medio (25-49 pts)</option>
              <option value="Alto">Alto (50-74 pts)</option>
              <option value="Crítico">Crítico (75-100 pts)</option>
            </select>
          </div>

          {/* Estado del Estudiante */}
          <div>
            <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Estado Estudiante</label>
            <select
              value={localFilters.estadoEstudiante}
              onChange={(e) => handleChange('estadoEstudiante', e.target.value)}
              className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
            >
              <option value="Todos">Todos los Estados</option>
              <option value="Activo">Activo</option>
              <option value="En Riesgo">En Riesgo</option>
              <option value="Egresado">Egresado</option>
              <option value="Retirado">Retirado</option>
            </select>
          </div>
        </div>

        {/* Secondary Collapsible Filters */}
        {isExpanded && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 mt-3 pt-3 border-t border-[#2D4F7D]">
            {/* Range Date Start */}
            <div>
              <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Fecha Inicio</label>
              <input
                type="date"
                value={localFilters.dateStart}
                onChange={(e) => handleChange('dateStart', e.target.value)}
                className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
              />
            </div>

            {/* Range Date End */}
            <div>
              <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Fecha Fin</label>
              <input
                type="date"
                value={localFilters.dateEnd}
                onChange={(e) => handleChange('dateEnd', e.target.value)}
                className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
              />
            </div>

            {/* Área */}
            <div>
              <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Área Institucional</label>
              <select
                value={localFilters.area}
                onChange={(e) => handleChange('area', e.target.value)}
                className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
              >
                <option value="Todas">Todas las Áreas</option>
                <option value="Admisiones">Admisiones</option>
                <option value="Académico">Académico</option>
                <option value="Tesorería">Tesorería</option>
                <option value="Secretaría General">Secretaría General</option>
                <option value="Tutoría">Tutoría y Bienestar</option>
              </select>
            </div>

            {/* Responsable */}
            <div>
              <label className="block text-[11px] font-bold text-[#D9E1EC] mb-1">Responsable / Gestor</label>
              <select
                value={localFilters.responsable}
                onChange={(e) => handleChange('responsable', e.target.value)}
                className="w-full bg-[#1D395D] text-white text-xs rounded-lg border border-[#2D4F7D] p-1.5 focus:border-[#F0DD00] focus:ring-1 focus:ring-[#F0DD00] outline-none font-medium"
              >
                <option value="Todos">Todos los Responsables</option>
                <option value="Lic. María Torres">Lic. María Torres</option>
                <option value="Ing. Roberto Silva">Ing. Roberto Silva</option>
                <option value="Dr. Carlos Mendoza">Dr. Carlos Mendoza</option>
                <option value="Mg. Ana Morales">Mg. Ana Morales</option>
                <option value="Lic. Laura Benítez">Lic. Laura Benítez</option>
              </select>
            </div>
          </div>
        )}

        {/* Filter Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-3 pt-2 border-t border-[#2D4F7D]">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-xs text-[#F0DD00] hover:underline font-bold flex items-center gap-1"
          >
            <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
            {isExpanded ? 'Menos filtros' : 'Más filtros (Fechas, Área, Responsable)'}
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveView}
              className="px-2.5 py-1 text-xs font-semibold bg-[#1D395D] hover:bg-[#2D4F7D] text-[#F8FAFC] border border-[#2D4F7D] rounded-lg transition-all flex items-center gap-1.5"
              title="Guardar esta configuración de filtros como vista preferida"
            >
              <Save className="w-3.5 h-3.5 text-[#F0DD00]" />
              Guardar Vista
            </button>
            <button
              onClick={handleReset}
              className="px-2.5 py-1 text-xs font-semibold bg-[#1D395D] hover:bg-[#2D4F7D] text-[#F8FAFC] border border-[#2D4F7D] rounded-lg transition-all flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#D9E1EC]" />
              Limpiar
            </button>
            <button
              onClick={handleApply}
              className="px-4 py-1.5 text-xs font-bold bg-[#1D395D] hover:bg-[#2D4F7D] text-white border border-[#F0DD00] rounded-lg transition-all shadow-sm flex items-center gap-1.5 active:scale-95"
            >
              <Filter className="w-3.5 h-3.5 text-[#F0DD00]" />
              Aplicar Filtros
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
