import React from 'react';
import { 
  Target, 
  UserPlus, 
  FileText, 
  AlertCircle, 
  Clock, 
  AlertTriangle, 
  ArrowRight, 
  ChevronRight, 
  PhoneCall, 
  FileWarning, 
  GraduationCap, 
  CheckSquare, 
  Bell,
  CheckCircle2
} from 'lucide-react';

export interface AdmissionsOperationalDashboardProps {
  onNavigateView?: (view: string) => void;
  onSelectStudent?: (studentId: string) => void;
  onOpenAIAssistantWithQuery?: (query: string) => void;
}

interface PriorityRow {
  id: string;
  studentId: string;
  name: string;
  situation: string;
  time: string;
  priority: 'Alta' | 'Media';
  actionLabel: string;
  targetView: 'applicants' | 'documental' | 'student-360' | 'interactions';
}

export const AdmissionsOperationalDashboard: React.FC<AdmissionsOperationalDashboardProps> = ({
  onNavigateView,
  onSelectStudent,
}) => {

  // MOCK: Exactamente los 5 registros requeridos de Prioridades de Hoy
  const priorityList: PriorityRow[] = [
    {
      id: 'p-1',
      studentId: 'st-001',
      name: 'Juan Pérez',
      situation: 'Documento pendiente',
      time: '3 días',
      priority: 'Alta',
      actionLabel: 'Ver',
      targetView: 'student-360',
    },
    {
      id: 'p-2',
      studentId: 'st-002',
      name: 'María Gómez',
      situation: '2 documentos observados',
      time: '2 días',
      priority: 'Alta',
      actionLabel: 'Revisar',
      targetView: 'documental',
    },
    {
      id: 'p-3',
      studentId: 'st-003',
      name: 'Carlos Rojas',
      situation: 'Matrícula pendiente',
      time: 'Hoy',
      priority: 'Media',
      actionLabel: 'Ver',
      targetView: 'student-360',
    },
    {
      id: 'p-4',
      studentId: 'st-004',
      name: 'Andrea Vargas',
      situation: 'Sin seguimiento',
      time: '5 días',
      priority: 'Alta',
      actionLabel: 'Contactar',
      targetView: 'interactions',
    },
    {
      id: 'p-5',
      studentId: 'st-007',
      name: 'Pedro Flores',
      situation: 'Requisito pendiente',
      time: '2 días',
      priority: 'Media',
      actionLabel: 'Ver',
      targetView: 'applicants',
    },
  ];

  const handleAction = (item: PriorityRow) => {
    if (item.targetView === 'student-360') {
      if (onSelectStudent) onSelectStudent(item.studentId);
      if (onNavigateView) onNavigateView('student-360');
    } else if (onNavigateView) {
      onNavigateView(item.targetView);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-5 select-none pb-8 animate-fade-in">
      
      {/* ========================================================================= */}
      {/* 1. ENCABEZADO PRINCIPAL                                                   */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-[10px] font-black bg-slate-900 text-amber-300 rounded uppercase tracking-wider">
              Admisiones
            </span>
            <span className="text-xs text-slate-400 font-medium">Panel Operativo Diario</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Inicio de Admisiones
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Resumen de actividades y casos que requieren atención.
          </p>
        </div>

        {/* Resumen sutil de Alertas requeridas (Sección 9) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onNavigateView && onNavigateView('alerts')}
            className="flex items-center gap-2 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-sm"
            title="Ver alertas del sistema"
          >
            <Bell className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
            <span>3 alertas requieren atención</span>
            <ChevronRight className="w-3 h-3 text-rose-500" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. PRIMERA FILA: 6 TARJETAS COMPACTAS (SECCIÓN 4)                         */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        {/* 1. Prospectos nuevos */}
        <div 
          onClick={() => onNavigateView && onNavigateView('prospects')}
          className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-slate-800 shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-extrabold text-slate-600 uppercase tracking-tight">
                Prospectos nuevos
              </span>
              <Target className="w-3.5 h-3.5 text-indigo-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors">
              23
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium leading-tight">
            Pendientes de contacto.
          </p>
        </div>

        {/* 2. Postulantes activos */}
        <div 
          onClick={() => onNavigateView && onNavigateView('applicants')}
          className="bg-white p-3.5 rounded-2xl border border-slate-200 hover:border-slate-800 shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-[11px] font-extrabold text-slate-600 uppercase tracking-tight">
                Postulantes activos
              </span>
              <UserPlus className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
              146
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 font-medium leading-tight">
            En proceso de admisión.
          </p>
        </div>

        {/* 3. Documentos por revisar */}
        <div 
          onClick={() => onNavigateView && onNavigateView('documental')}
          className="bg-white p-3.5 rounded-2xl border border-blue-200 bg-blue-50/20 hover:border-blue-600 shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-blue-900 mb-1">
              <span className="text-[11px] font-extrabold text-blue-900 uppercase tracking-tight">
                Docs. por revisar
              </span>
              <FileText className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-blue-950 group-hover:text-blue-700 transition-colors">
              38
            </div>
          </div>
          <p className="text-[11px] text-blue-900/75 mt-1 font-medium leading-tight">
            Esperando revisión.
          </p>
        </div>

        {/* 4. Documentos observados */}
        <div 
          onClick={() => onNavigateView && onNavigateView('documental')}
          className="bg-white p-3.5 rounded-2xl border border-amber-200 bg-amber-50/20 hover:border-amber-600 shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-amber-900 mb-1">
              <span className="text-[11px] font-extrabold text-amber-900 uppercase tracking-tight">
                Docs. observados
              </span>
              <FileWarning className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-950 group-hover:text-amber-700 transition-colors">
              17
            </div>
          </div>
          <p className="text-[11px] text-amber-900/75 mt-1 font-medium leading-tight">
            Esperando corrección.
          </p>
        </div>

        {/* 5. Sin seguimiento */}
        <div 
          onClick={() => onNavigateView && onNavigateView('interactions')}
          className="bg-white p-3.5 rounded-2xl border border-amber-200 bg-amber-50/20 hover:border-amber-600 shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-amber-900 mb-1">
              <span className="text-[11px] font-extrabold text-amber-900 uppercase tracking-tight">
                Sin seguimiento
              </span>
              <Clock className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-amber-950 group-hover:text-amber-700 transition-colors">
              12
            </div>
          </div>
          <p className="text-[11px] text-amber-900/75 mt-1 font-medium leading-tight">
            Requieren contacto.
          </p>
        </div>

        {/* 6. Tareas vencidas */}
        <div 
          onClick={() => onNavigateView && onNavigateView('tasks')}
          className="bg-white p-3.5 rounded-2xl border border-rose-200 bg-rose-50/20 hover:border-rose-600 shadow-sm transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between text-rose-900 mb-1">
              <span className="text-[11px] font-extrabold text-rose-900 uppercase tracking-tight">
                Tareas vencidas
              </span>
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
            </div>
            <div className="text-2xl font-black text-rose-950 group-hover:text-rose-700 transition-colors">
              6
            </div>
          </div>
          <p className="text-[11px] text-rose-900/75 mt-1 font-medium leading-tight">
            Requieren atención.
          </p>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 3. SECCIÓN PRINCIPAL: PRIORIDADES DE HOY (SECCIÓN 5)                      */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 sm:px-5 sm:py-3.5 bg-slate-900 text-white flex items-center justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-300" />
              <span>Prioridades de hoy</span>
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Casos que requieren atención inmediata.
            </p>
          </div>
          <span className="text-[11px] font-bold text-amber-300 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
            5 casos prioritarios
          </span>
        </div>

        {/* Tabla de Casos */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-extrabold text-[10px] tracking-wider">
              <tr>
                <th className="py-2.5 px-4 sm:px-5">Postulante</th>
                <th className="py-2.5 px-4">Situación</th>
                <th className="py-2.5 px-4">Antigüedad</th>
                <th className="py-2.5 px-4 text-center">Prioridad</th>
                <th className="py-2.5 px-4 sm:px-5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {priorityList.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  
                  {/* Postulante */}
                  <td className="py-3 px-4 sm:px-5 font-bold text-slate-900 whitespace-nowrap">
                    {item.name}
                  </td>

                  {/* Situación */}
                  <td className="py-3 px-4 text-slate-700 font-medium whitespace-nowrap">
                    {item.situation}
                  </td>

                  {/* Antigüedad / Tiempo */}
                  <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 font-medium">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {item.time}
                    </span>
                  </td>

                  {/* Prioridad */}
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span className={`px-2.5 py-0.5 text-[10px] font-black rounded-md inline-block ${
                      item.priority === 'Alta'
                        ? 'bg-rose-100 text-rose-800 border border-rose-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}>
                      {item.priority}
                    </span>
                  </td>

                  {/* Acción */}
                  <td className="py-3 px-4 sm:px-5 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleAction(item)}
                      className="px-3 py-1 bg-slate-100 hover:bg-slate-900 text-slate-800 hover:text-white font-extrabold text-xs rounded-lg transition-all active:scale-95 border border-slate-200 shadow-sm"
                    >
                      {item.actionLabel}
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pie de Sección: Botón Ver todos */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-center">
          <button
            onClick={() => onNavigateView && onNavigateView('applicants')}
            className="text-xs font-extrabold text-slate-800 hover:text-indigo-600 flex items-center gap-1 transition-colors px-3 py-1 rounded-lg hover:bg-slate-200"
          >
            <span>Ver todos</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. ESTADO DEL PROCESO (EMBUDO COMPACTO EN UNA SOLA FILA - SECCIÓN 6)      */}
      {/* ========================================================================= */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-slate-700" />
            <span>Estado del proceso</span>
          </h2>
          <span className="text-[11px] font-bold text-slate-400">
            Flujo general de admisión
          </span>
        </div>

        {/* Fila única compacta de conversión */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 items-center">
          
          {/* Etapa 1: Prospectos */}
          <div 
            onClick={() => onNavigateView && onNavigateView('prospects')}
            className="p-3 bg-slate-50 hover:bg-indigo-50/40 border border-slate-200 hover:border-indigo-300 rounded-xl transition-all cursor-pointer text-center group"
          >
            <div className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-indigo-600">
              2.877
            </div>
            <div className="text-xs font-extrabold text-slate-600 uppercase tracking-tight">
              Prospectos
            </div>
          </div>

          {/* Etapa 2: Postulantes */}
          <div 
            onClick={() => onNavigateView && onNavigateView('applicants')}
            className="p-3 bg-slate-50 hover:bg-emerald-50/40 border border-slate-200 hover:border-emerald-300 rounded-xl transition-all cursor-pointer text-center group relative"
          >
            <div className="text-[10px] font-black text-emerald-700 mb-0.5">
              → 62%
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-emerald-600">
              1.784
            </div>
            <div className="text-xs font-extrabold text-slate-600 uppercase tracking-tight">
              Postulantes
            </div>
          </div>

          {/* Etapa 3: Admitidos */}
          <div 
            onClick={() => onNavigateView && onNavigateView('applicants')}
            className="p-3 bg-slate-50 hover:bg-blue-50/40 border border-slate-200 hover:border-blue-300 rounded-xl transition-all cursor-pointer text-center group relative"
          >
            <div className="text-[10px] font-black text-blue-700 mb-0.5">
              → 71%
            </div>
            <div className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-blue-600">
              1.266
            </div>
            <div className="text-xs font-extrabold text-slate-600 uppercase tracking-tight">
              Admitidos
            </div>
          </div>

          {/* Etapa 4: Matriculados */}
          <div 
            onClick={() => onNavigateView && onNavigateView('students')}
            className="p-3 bg-emerald-50/60 hover:bg-emerald-100/60 border border-emerald-200 hover:border-emerald-400 rounded-xl transition-all cursor-pointer text-center group relative"
          >
            <div className="text-[10px] font-black text-emerald-800 mb-0.5">
              → 64.8%
            </div>
            <div className="text-xl sm:text-2xl font-black text-emerald-950">
              820
            </div>
            <div className="text-xs font-extrabold text-emerald-800 uppercase tracking-tight">
              Matriculados
            </div>
          </div>

        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. FILA INFERIOR: DOCUMENTACIÓN PENDIENTE + SEGUIMIENTOS Y TAREAS         */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* TARJETA 1: DOCUMENTACIÓN PENDIENTE (SECCIÓN 7) */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" />
                <span>Documentación pendiente</span>
              </h2>
            </div>

            <div className="mt-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-blue-50/50 border border-blue-100">
                <span className="text-slate-700 font-medium">Por revisar:</span>
                <span className="font-black text-blue-900 text-sm">38</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50/50 border border-amber-100">
                <span className="text-slate-700 font-medium">Observados:</span>
                <span className="font-black text-amber-950 text-sm">17</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-purple-50/50 border border-purple-100">
                <span className="text-slate-700 font-medium">Esperando nueva versión:</span>
                <span className="font-black text-purple-950 text-sm">9</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateView && onNavigateView('documental')}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl transition-all active:scale-95 shadow-sm flex items-center justify-center gap-1.5"
          >
            <span>Ir a Documentos</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* TARJETA 2: SEGUIMIENTOS Y TAREAS (SECCIÓN 8) */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-emerald-600" />
                <span>Seguimientos y tareas</span>
              </h2>
            </div>

            <div className="mt-3.5 space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-lg bg-amber-50/50 border border-amber-100">
                <span className="text-slate-700 font-medium">Casos sin seguimiento:</span>
                <span className="font-black text-amber-950 text-sm">12</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-rose-50/50 border border-rose-100">
                <span className="text-slate-700 font-medium">Tareas vencidas:</span>
                <span className="font-black text-rose-950 text-sm">6</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
                <span className="text-slate-700 font-medium">Contactos programados para hoy:</span>
                <span className="font-black text-emerald-950 text-sm">4</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateView && onNavigateView('interactions')}
            className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold rounded-xl transition-all active:scale-95 shadow-sm flex items-center justify-center gap-1.5"
          >
            <span>Ver pendientes</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

    </div>
  );
};
