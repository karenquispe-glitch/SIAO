import React, { useState } from 'react';
import { 
  FileText, Bell, CheckSquare, Sparkles, Eye, Save, CheckCircle2, 
  ShieldCheck, HardDrive, Lock, Clock, Sliders, Monitor, AlertCircle
} from 'lucide-react';

interface AdminConfigViewProps {
  activeSedeName?: string;
  onShowToast?: (message: string) => void;
}

export const AdminConfigView: React.FC<AdminConfigViewProps> = ({
  activeSedeName = 'Santa Cruz Central',
  onShowToast,
}) => {
  const [activeTab, setActiveTab] = useState<
    'files' | 'notifications' | 'tasks' | 'assistant' | 'appearance'
  >('files');

  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form states for settings
  const [filesConfig, setFilesConfig] = useState({
    allowedFormats: ['PDF', 'JPG', 'PNG', 'DOCX'],
    maxSizeMb: '10',
    maxFilesPerDoc: '5',
    versionRetention: 'keep-5',
    allowObservedReplacement: true,
    blockDangerousFiles: true,
  });

  const [notifConfig, setNotifConfig] = useState({
    internalNotifs: true,
    emailNotifs: true,
    smsNotifs: false,
    allowedTimeStart: '08:00',
    allowedTimeEnd: '20:00',
    defaultAnticipationHours: '24',
    retentionDays: '90',
  });

  const [tasksConfig, setTasksConfig] = useState({
    defaultPriority: 'Media',
    defaultDeadlineDays: '3',
    reminderHoursBefore: '24',
    allowReassignment: true,
    requireCommentsOnStatusChange: true,
    allowAttachments: true,
    autoCloseInactiveDays: '15',
    taskStates: ['Pendiente', 'En Proceso', 'En Revisión', 'Completada', 'Cancelada'],
  });

  const [assistantConfig, setAssistantConfig] = useState({
    enabled: true,
    enabledModules: {
      admissions: true,
      academic: true,
      financial: true,
      config: true,
    },
    mandatoryHumanConfirmation: true,
    historyRetentionDays: '30',
    dataPrivacyProtection: true,
    aiGeneratedWarning: true,
  });

  const [appearanceConfig, setAppearanceConfig] = useState({
    textSize: 'normal',
    contrastLevel: 'standard',
    layoutDensity: 'comfortable',
    sidebarDefault: 'expanded',
    reducedAnimations: false,
    contextualHelp: true,
    rowsPerPage: '25',
    showDemoBadge: true,
  });

  const handleSave = () => {
    setSavedSuccess(true);
    if (onShowToast) {
      onShowToast('Preferencias de configuración guardadas exitosamente.');
    }
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 select-none">
      {/* Toast Confirmation */}
      {savedSuccess && (
        <div className="p-3 bg-emerald-600 text-white font-bold rounded-xl text-xs shadow-lg flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Configuración guardada correctamente en el sistema.
          </span>
          <button onClick={() => setSavedSuccess(false)} className="text-emerald-200 hover:text-white">✕</button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#1D395D] shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00]/20 text-[#F0DD00] border border-[#F0DD00]/30 rounded-full inline-block mb-1.5 uppercase tracking-wide">
            Módulo: Configuración • Sede: {activeSedeName}
          </span>
          <h2 className="text-xl font-black text-slate-100">Configuración de SIAO</h2>
          <p className="text-xs text-slate-300 mt-0.5 max-w-2xl">
            Define las preferencias generales de archivos, notificaciones, tareas, asistente inteligente y accesibilidad.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-4 py-2.5 bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
        >
          <Save className="w-4 h-4" /> Guardar Cambios
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('files')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'files'
              ? 'bg-[#0E1B3A] text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FileText className="w-4 h-4 text-[#F0DD00]" />
          1. Archivos y documentos
        </button>

        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'notifications'
              ? 'bg-[#0E1B3A] text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Bell className="w-4 h-4 text-[#F0DD00]" />
          2. Notificaciones
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'tasks'
              ? 'bg-[#0E1B3A] text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <CheckSquare className="w-4 h-4 text-[#F0DD00]" />
          3. Tareas y seguimiento
        </button>

        <button
          onClick={() => setActiveTab('assistant')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'assistant'
              ? 'bg-[#0E1B3A] text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#F0DD00]" />
          4. Asistente inteligente
        </button>

        <button
          onClick={() => setActiveTab('appearance')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'appearance'
              ? 'bg-[#0E1B3A] text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Eye className="w-4 h-4 text-[#F0DD00]" />
          5. Apariencia y accesibilidad
        </button>
      </div>

      {/* Tab Panels */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm text-xs">
        {/* -------------------------------------------------------------
            TAB 1: ARCHIVOS Y DOCUMENTOS
        ------------------------------------------------------------- */}
        {activeTab === 'files' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-extrabold text-[#0E1B3A] flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-indigo-600" />
                Preferencias Generales de Archivos y Almacenamiento
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">
                Configura los formatos, límites de tamaño, versiones y restricciones de seguridad para documentos institucionales.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Formatos Permitidos */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="font-bold text-slate-900 block">Formatos de archivo permitidos</label>
                <p className="text-[11px] text-slate-500">Selecciona las extensiones autorizadas para la carga en el portal y expediente.</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {['PDF', 'JPG', 'PNG', 'DOCX', 'XLSX', 'ZIP'].map((fmt) => {
                    const isChecked = filesConfig.allowedFormats.includes(fmt);
                    return (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() => {
                          setFilesConfig((prev) => ({
                            ...prev,
                            allowedFormats: isChecked
                              ? prev.allowedFormats.filter((f) => f !== fmt)
                              : [...prev.allowedFormats, fmt],
                          }));
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                          isChecked
                            ? 'bg-[#0E1B3A] text-white border-[#0E1B3A]'
                            : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {isChecked ? '✓ ' : '+ '}.{fmt.toLowerCase()}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tamaño Máximo */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="font-bold text-slate-900 block">Tamaño máximo por archivo</label>
                <p className="text-[11px] text-slate-500">Límite individual asignado por documento para prevenir saturación.</p>
                <select
                  value={filesConfig.maxSizeMb}
                  onChange={(e) => setFilesConfig({ ...filesConfig, maxSizeMb: e.target.value })}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-[#0E1B3A]"
                >
                  <option value="5">5 MB (Estándar recomendado)</option>
                  <option value="10">10 MB (Permite escaneos de alta calidad)</option>
                  <option value="25">25 MB (Para dossiers o tesis completas)</option>
                  <option value="50">50 MB (Máximo amplio)</option>
                </select>
              </div>

              {/* Cantidad Máxima */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="font-bold text-slate-900 block">Cantidad máxima de archivos por envío</label>
                <p className="text-[11px] text-slate-500">Número de archivos que un usuario puede cargar simultáneamente.</p>
                <select
                  value={filesConfig.maxFilesPerDoc}
                  onChange={(e) => setFilesConfig({ ...filesConfig, maxFilesPerDoc: e.target.value })}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-[#0E1B3A]"
                >
                  <option value="3">Hasta 3 archivos simultáneos</option>
                  <option value="5">Hasta 5 archivos simultáneos (Predeterminado)</option>
                  <option value="10">Hasta 10 archivos simultáneos</option>
                </select>
              </div>

              {/* Conservación de Versiones */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="font-bold text-slate-900 block">Conservación de versiones históricas</label>
                <p className="text-[11px] text-slate-500">Política de retención al resubir documentos reemplazados.</p>
                <select
                  value={filesConfig.versionRetention}
                  onChange={(e) => setFilesConfig({ ...filesConfig, versionRetention: e.target.value })}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-[#0E1B3A]"
                >
                  <option value="keep-5">Mantener hasta 5 versiones previas en auditoría</option>
                  <option value="keep-all">Mantener todas las versiones históricas</option>
                  <option value="current-only">Conservar únicamente la versión vigente más reciente</option>
                </select>
              </div>
            </div>

            {/* Security Toggles */}
            <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-xl space-y-3">
              <h4 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                Seguridad y Tratamiento de Documentos Observados
              </h4>

              <div className="flex items-center justify-between gap-4 py-2 border-b border-amber-200/60">
                <div>
                  <span className="font-bold text-slate-900 block">Reemplazo de documentos observados</span>
                  <span className="text-[11px] text-slate-600">Permitir que el postulante o estudiante resuba un documento observado directamente.</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={filesConfig.allowObservedReplacement}
                    onChange={(e) => setFilesConfig({ ...filesConfig, allowObservedReplacement: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0E1B3A]"></div>
                </label>
              </div>

              <div className="flex items-center justify-between gap-4 py-1">
                <div>
                  <span className="font-bold text-slate-900 block">Bloqueo estricto de archivos peligrosos</span>
                  <span className="text-[11px] text-slate-600">Rechazar automáticamente archivos ejecutables (.exe, .bat, .sh), macros o scripts sospechosos.</span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={filesConfig.blockDangerousFiles}
                    onChange={(e) => setFilesConfig({ ...filesConfig, blockDangerousFiles: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#16A34A]"></div>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 2: NOTIFICACIONES
        ------------------------------------------------------------- */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-extrabold text-[#0E1B3A] flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-600" />
                Preferencias Generales de Notificaciones Institucionales
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">
                Establece los canales generales de comunicación, horarios permitidos y anticipación para avisos globales.
              </p>
            </div>

            {/* Canales Generales */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Notificaciones Internas</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifConfig.internalNotifs}
                      onChange={(e) => setNotifConfig({ ...notifConfig, internalNotifs: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0E1B3A]"></div>
                  </label>
                </div>
                <p className="text-[11px] text-slate-500">Alertas en la campana dentro de la plataforma SIAO.</p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">Correo Institucional</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifConfig.emailNotifs}
                      onChange={(e) => setNotifConfig({ ...notifConfig, emailNotifs: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0E1B3A]"></div>
                  </label>
                </div>
                <p className="text-[11px] text-slate-500">Envíos dirigidos al correo institucional del usuario.</p>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">SMS (Cuando esté disponible)</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notifConfig.smsNotifs}
                      onChange={(e) => setNotifConfig({ ...notifConfig, smsNotifs: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0E1B3A]"></div>
                  </label>
                </div>
                <p className="text-[11px] text-slate-500">Mensajería corta para alertas de prioridad alta.</p>
              </div>
            </div>

            {/* Horario y Anticipación */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <label className="font-bold text-slate-900 block flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  Horario permitido de envío masivo / automático
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">Hora Inicio</span>
                    <input
                      type="time"
                      value={notifConfig.allowedTimeStart}
                      onChange={(e) => setNotifConfig({ ...notifConfig, allowedTimeStart: e.target.value })}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-500 block mb-1">Hora Fin</span>
                    <input
                      type="time"
                      value={notifConfig.allowedTimeEnd}
                      onChange={(e) => setNotifConfig({ ...notifConfig, allowedTimeEnd: e.target.value })}
                      className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <label className="font-bold text-slate-900 block">Anticipación predeterminada para avisos</label>
                <select
                  value={notifConfig.defaultAnticipationHours}
                  onChange={(e) => setNotifConfig({ ...notifConfig, defaultAnticipationHours: e.target.value })}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-800 focus:outline-none focus:border-[#0E1B3A]"
                >
                  <option value="12">12 horas antes</option>
                  <option value="24">24 horas antes (Recomendado)</option>
                  <option value="48">48 horas antes</option>
                  <option value="72">72 horas (3 días antes)</option>
                </select>

                <div className="pt-2">
                  <label className="font-bold text-slate-900 block mb-1">Conservación de historial de notificaciones</label>
                  <select
                    value={notifConfig.retentionDays}
                    onChange={(e) => setNotifConfig({ ...notifConfig, retentionDays: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                  >
                    <option value="30">30 días</option>
                    <option value="90">90 días (Predeterminado)</option>
                    <option value="180">180 días</option>
                    <option value="365">1 año completo</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 3: TAREAS Y SEGUIMIENTO
        ------------------------------------------------------------- */}
        {activeTab === 'tasks' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-extrabold text-[#0E1B3A] flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-indigo-600" />
                Configuración de Tareas y Seguimiento Operativo
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">
                Define las prioridades, plazos por defecto y reglas de reasignación para la gestión de tareas administrativas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <div>
                  <label className="font-bold text-slate-900 block mb-1">Prioridad predeterminada para nuevas tareas</label>
                  <select
                    value={tasksConfig.defaultPriority}
                    onChange={(e) => setTasksConfig({ ...tasksConfig, defaultPriority: e.target.value })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-800"
                  >
                    <option value="Baja">Baja</option>
                    <option value="Media">Media (Predeterminada)</option>
                    <option value="Alta">Alta</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-900 block mb-1">Plazo predeterminado de resolución</label>
                  <select
                    value={tasksConfig.defaultDeadlineDays}
                    onChange={(e) => setTasksConfig({ ...tasksConfig, defaultDeadlineDays: e.target.value })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-800"
                  >
                    <option value="1">1 día hábil (Express)</option>
                    <option value="3">3 días hábiles (Estándar)</option>
                    <option value="5">5 días hábiles</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-900 block mb-1">Recordatorio previo al vencimiento</label>
                  <select
                    value={tasksConfig.reminderHoursBefore}
                    onChange={(e) => setTasksConfig({ ...tasksConfig, reminderHoursBefore: e.target.value })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold text-slate-800"
                  >
                    <option value="12">12 horas antes</option>
                    <option value="24">24 horas antes</option>
                    <option value="48">48 horas antes</option>
                  </select>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <span className="font-bold text-slate-900 block mb-2">Reglas de Seguimiento y Cierre</span>

                <div className="space-y-2">
                  <label className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 cursor-pointer">
                    <span className="font-bold text-slate-800">Permitir reasignación entre coordinadores</span>
                    <input
                      type="checkbox"
                      checked={tasksConfig.allowReassignment}
                      onChange={(e) => setTasksConfig({ ...tasksConfig, allowReassignment: e.target.checked })}
                      className="w-4 h-4 text-[#0E1B3A] rounded focus:ring-0"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 cursor-pointer">
                    <span className="font-bold text-slate-800">Comentario obligatorio al cambiar estado</span>
                    <input
                      type="checkbox"
                      checked={tasksConfig.requireCommentsOnStatusChange}
                      onChange={(e) => setTasksConfig({ ...tasksConfig, requireCommentsOnStatusChange: e.target.checked })}
                      className="w-4 h-4 text-[#0E1B3A] rounded focus:ring-0"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 cursor-pointer">
                    <span className="font-bold text-slate-800">Permitir archivos adjuntos en tareas</span>
                    <input
                      type="checkbox"
                      checked={tasksConfig.allowAttachments}
                      onChange={(e) => setTasksConfig({ ...tasksConfig, allowAttachments: e.target.checked })}
                      className="w-4 h-4 text-[#0E1B3A] rounded focus:ring-0"
                    />
                  </label>
                </div>

                <div className="pt-2">
                  <label className="font-bold text-slate-900 block mb-1">Cierre automático por inactividad</label>
                  <select
                    value={tasksConfig.autoCloseInactiveDays}
                    onChange={(e) => setTasksConfig({ ...tasksConfig, autoCloseInactiveDays: e.target.value })}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg font-bold"
                  >
                    <option value="0">Desactivado (No cerrar automáticamente)</option>
                    <option value="15">Tras 15 días inactiva</option>
                    <option value="30">Tras 30 días inactiva</option>
                  </select>
                </div>
              </div>
            </div>

            {/* List of configured task statuses */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
              <span className="font-bold text-slate-900 block">Estados de Tareas Habilitados</span>
              <div className="flex flex-wrap gap-2">
                {tasksConfig.taskStates.map((st) => (
                  <span key={st} className="px-3 py-1 bg-white border border-slate-300 text-slate-800 font-bold rounded-lg text-xs">
                    • {st}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 4: ASISTENTE INTELIGENTE
        ------------------------------------------------------------- */}
        {activeTab === 'assistant' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-extrabold text-[#0E1B3A] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Configuración Institucional del Asistente SIAO
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">
                Administra la activación global, permisos de módulos, privacidad y políticas de confirmación obligatoria.
              </p>
            </div>

            {/* Toggle Principal */}
            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between gap-4">
              <div>
                <span className="font-extrabold text-[#0E1B3A] text-sm block">Activar Asistente SIAO en el Sistema</span>
                <p className="text-[11px] text-slate-600">
                  Habilita el botón flotante y el panel contextual de Inteligencia Artificial para administradores y coordinadores.
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={assistantConfig.enabled}
                  onChange={(e) => setAssistantConfig({ ...assistantConfig, enabled: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-12 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0E1B3A]"></div>
              </label>
            </div>

            {/* Módulos Habilitados */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <span className="font-bold text-slate-900 block">Módulos habilitados para asistencia contextual</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries({
                  admissions: 'Admisiones & Marketing',
                  academic: 'Coordinación Académica',
                  financial: 'Contabilidad & Pagos',
                  config: 'Configuración & Sistema',
                }).map(([key, label]) => {
                  const isChecked = (assistantConfig.enabledModules as Record<string, boolean>)[key];
                  return (
                    <label key={key} className="flex items-center gap-2 p-2.5 bg-white border border-slate-200 rounded-xl cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          setAssistantConfig((prev) => ({
                            ...prev,
                            enabledModules: {
                              ...prev.enabledModules,
                              [key]: e.target.checked,
                            },
                          }));
                        }}
                        className="w-4 h-4 text-[#0E1B3A] rounded"
                      />
                      <span className="font-bold text-slate-800 text-xs">{label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Privacidad & Confirmación */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  Gobernanza y Confirmación Humana Obligatoria
                </h4>

                <div className="flex items-center justify-between gap-2 py-1">
                  <div>
                    <span className="font-bold text-slate-800 block">Confirmación humana obligatoria</span>
                    <span className="text-[11px] text-slate-500">Ningún cambio administrativo se aplicará sin confirmación expresa del usuario.</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={assistantConfig.mandatoryHumanConfirmation}
                      onChange={(e) => setAssistantConfig({ ...assistantConfig, mandatoryHumanConfirmation: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#16A34A]"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between gap-2 py-1">
                  <div>
                    <span className="font-bold text-slate-800 block">Protección de Datos Personales (PII)</span>
                    <span className="text-[11px] text-slate-500">Filtrar automáticamente números de documento y datos sensibles antes del procesamiento.</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={assistantConfig.dataPrivacyProtection}
                      onChange={(e) => setAssistantConfig({ ...assistantConfig, dataPrivacyProtection: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#16A34A]"></div>
                  </label>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  Historial y Avisos Legales
                </h4>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Historial temporal de conversaciones</label>
                  <select
                    value={assistantConfig.historyRetentionDays}
                    onChange={(e) => setAssistantConfig({ ...assistantConfig, historyRetentionDays: e.target.value })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold"
                  >
                    <option value="7">7 días por sede</option>
                    <option value="30">30 días por sede (Predeterminado)</option>
                    <option value="60">60 días por sede</option>
                    <option value="0">No almacenar historial en sesión local</option>
                  </select>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2">
                  <div>
                    <span className="font-bold text-slate-800 block">Advertencias de contenido generado por IA</span>
                    <span className="text-[11px] text-slate-500">Mostrar aviso de verificación en las respuestas generadas por el asistente.</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer shrink-0">
                    <input
                      type="checkbox"
                      checked={assistantConfig.aiGeneratedWarning}
                      onChange={(e) => setAssistantConfig({ ...assistantConfig, aiGeneratedWarning: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0E1B3A]"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 5: APARIENCIA Y ACCESIBILIDAD
        ------------------------------------------------------------- */}
        {activeTab === 'appearance' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-extrabold text-[#0E1B3A] flex items-center gap-2">
                <Monitor className="w-4 h-4 text-indigo-600" />
                Apariencia y Accesibilidad de la Interfaz SIAO
              </h3>
              <p className="text-slate-500 text-xs mt-0.5">
                Personaliza la densidad visual, tamaño de fuentes, ayuda contextual y accesibilidad sin alterar los colores institucionales.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Tamaño del Texto */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="font-bold text-slate-900 block">Tamaño del texto de la interfaz</label>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  {[
                    { id: 'normal', label: 'Normal (100%)' },
                    { id: 'large', label: 'Grande (110%)' },
                    { id: 'xlarge', label: 'Extra (120%)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAppearanceConfig({ ...appearanceConfig, textSize: opt.id })}
                      className={`p-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        appearanceConfig.textSize === opt.id
                          ? 'bg-[#0E1B3A] text-white border-[#0E1B3A]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Nivel de Contraste */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="font-bold text-slate-900 block">Nivel de contraste visual</label>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { id: 'standard', label: 'Estándar Institucional' },
                    { id: 'high', label: 'Alto Contraste (AA+)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAppearanceConfig({ ...appearanceConfig, contrastLevel: opt.id })}
                      className={`p-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        appearanceConfig.contrastLevel === opt.id
                          ? 'bg-[#0E1B3A] text-white border-[#0E1B3A]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Diseño Compacto o Cómodo */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="font-bold text-slate-900 block">Densidad de diseño</label>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { id: 'comfortable', label: 'Diseño Cómodo (Espacioso)' },
                    { id: 'compact', label: 'Diseño Compacto (Densa)' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAppearanceConfig({ ...appearanceConfig, layoutDensity: opt.id })}
                      className={`p-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        appearanceConfig.layoutDensity === opt.id
                          ? 'bg-[#0E1B3A] text-white border-[#0E1B3A]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Menú Lateral */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="font-bold text-slate-900 block">Menú lateral al iniciar</label>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {[
                    { id: 'expanded', label: 'Expandido por defecto' },
                    { id: 'collapsed', label: 'Contraído' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAppearanceConfig({ ...appearanceConfig, sidebarDefault: opt.id })}
                      className={`p-2.5 rounded-xl text-xs font-bold border cursor-pointer ${
                        appearanceConfig.sidebarDefault === opt.id
                          ? 'bg-[#0E1B3A] text-white border-[#0E1B3A]'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Switches de Accesibilidad adicionales */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <span className="font-bold text-slate-900 block">Ayudas Contextuales y Tablas</span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <label className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <span className="font-bold text-slate-800">Animaciones reducidas (Movimiento)</span>
                  <input
                    type="checkbox"
                    checked={appearanceConfig.reducedAnimations}
                    onChange={(e) => setAppearanceConfig({ ...appearanceConfig, reducedAnimations: e.target.checked })}
                    className="w-4 h-4 text-[#0E1B3A] rounded"
                  />
                </label>

                <label className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-slate-200 cursor-pointer">
                  <span className="font-bold text-slate-800">Ayudas contextuales (Tooltips e indicaciones)</span>
                  <input
                    type="checkbox"
                    checked={appearanceConfig.contextualHelp}
                    onChange={(e) => setAppearanceConfig({ ...appearanceConfig, contextualHelp: e.target.checked })}
                    className="w-4 h-4 text-[#0E1B3A] rounded"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="font-bold text-slate-800 block mb-1">Registros por página en tablas</label>
                  <select
                    value={appearanceConfig.rowsPerPage}
                    onChange={(e) => setAppearanceConfig({ ...appearanceConfig, rowsPerPage: e.target.value })}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold"
                  >
                    <option value="10">10 registros por página</option>
                    <option value="25">25 registros por página (Predeterminado)</option>
                    <option value="50">50 registros por página</option>
                    <option value="100">100 registros por página</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-800 block mb-1">Indicador de Entorno de Demostración</label>
                  <label className="flex items-center justify-between p-2 bg-white rounded-xl border border-slate-200 cursor-pointer mt-1">
                    <span className="font-bold text-slate-700 text-xs">Mostrar banner visual "Entorno Demo SIAO"</span>
                    <input
                      type="checkbox"
                      checked={appearanceConfig.showDemoBadge}
                      onChange={(e) => setAppearanceConfig({ ...appearanceConfig, showDemoBadge: e.target.checked })}
                      className="w-4 h-4 text-[#0E1B3A] rounded"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
