import React, { useState, useEffect } from 'react';
import { X, Sliders, CheckCircle2, ChevronRight, ChevronLeft, AlertTriangle, ShieldAlert, Sparkles, Layers, Info, Check } from 'lucide-react';
import { dataStore, RuleTriggerItem } from '../../services/dataStore';

interface RuleWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
  existingRule?: RuleTriggerItem | null;
  activeSedeName?: string;
}

const CONDITION_PRESETS = [
  { id: 'postulante_requisitos', label: 'Postulante con requisitos pendientes', template: (x: any) => `Un postulante mantenga requisitos obligatorios pendientes durante ${x || 5} días` },
  { id: 'estudiante_mora', label: 'Estudiante con mora en colegiatura', template: (x: any) => `Un estudiante registre mora en su plan de pagos superior a ${x || 15} días hábiles` },
  { id: 'promedio_bajo', label: 'Estudiante con promedio en riesgo', template: (x: any) => `Un estudiante registre un promedio acumulado inferior a ${x || 11.5} puntos` },
  { id: 'doc_proximo_vencer', label: 'Documento de expediente próximo a vencer', template: (x: any) => `Un documento de expediente oficial venza en menos de ${x || 10} días` },
  { id: 'doc_vencido', label: 'Documento de expediente vencido', template: (x: any) => `Un documento de expediente obligatorio tenga más de ${x || 30} días de vencido` },
  { id: 'postulante_sin_seguimiento', label: 'Postulante sin seguimiento comercial', template: (x: any) => `Un postulante permanezca sin contacto ni seguimiento comercial durante ${x || 3} días` },
  { id: 'tarea_vencida', label: 'Tarea institucional vencida', template: (x: any) => `Una tarea operativa permanezca en estado pendiente pasada su fecha límite` },
  { id: 'usuario_sin_rol', label: 'Usuario registrado sin rol asignado', template: (x: any) => `Un usuario inicie sesión por primera vez sin asignación de rol activo` },
  { id: 'integracion_desactualizada', label: 'Integración sin actualización reciente', template: (x: any) => `La sincronización con la base de datos externa no se ejecute en ${x || 24} horas` },
];

const ACTION_PRESETS = [
  { id: 'crear_tarea', label: 'Crear una tarea obligatoria', isSensitive: false },
  { id: 'generar_alerta', label: 'Generar una alerta institucional', isSensitive: false },
  { id: 'notificacion_interna', label: 'Enviar una notificación interna en sistema', isSensitive: false },
  { id: 'correo_institucional', label: 'Enviar correo electrónico institucional', isSensitive: false },
  { id: 'asignar_responsable', label: 'Asignar un responsable de atención', isSensitive: false },
  { id: 'solicitar_revision', label: 'Solicitar revisión y dictamen administrativo', isSensitive: false },
  { id: 'marcar_seguimiento', label: 'Marcar registro para seguimiento prioritario', isSensitive: false },
  { id: 'borrador_mensaje', label: 'Generar un borrador de mensaje con IA', isSensitive: false },
  { id: 'bloquear_expediente', label: 'Bloquear expediente e inhabilitar emisión de certificados', isSensitive: true },
];

export const RuleWizardModal: React.FC<RuleWizardModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  existingRule,
  activeSedeName = 'ESAM Santa Cruz',
}) => {
  const [step, setStep] = useState<number>(1);
  const [duplicateError, setDuplicateError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    module: 'Contabilidad',
    priority: 'Alta' as 'Alta' | 'Media' | 'Baja',
    initialStatus: 'Activo' as 'Activo' | 'Borrador',

    // Condition Step
    conditionType: 'estudiante_mora',
    conditionValue: '15',

    // Action Step
    actionType: 'generar_alerta',
    assignedTo: 'Área Contable / Finanzas',
    actionPriority: 'Alta' as 'Alta' | 'Media' | 'Baja',
    deadline: '24 horas hábiles',
    channel: 'Notificación en plataforma',
    templateMessage: 'Estimado estudiante, se detectó un compromiso de pago pendiente. Por favor regularizar en tesorería.',

    // Scope Step
    scopeSede: activeSedeName,
    programScope: 'Todos los programas',
    userType: 'Estudiantes activos',
    responsibleRole: 'Coordinación Académica',
  });

  useEffect(() => {
    if (existingRule) {
      setFormData({
        name: existingRule.name,
        description: existingRule.description || '',
        module: existingRule.module || 'Contabilidad',
        priority: existingRule.priority || 'Alta',
        initialStatus: existingRule.status === 'Borrador' ? 'Borrador' : 'Activo',

        conditionType: existingRule.conditionDetails?.type || 'estudiante_mora',
        conditionValue: String(existingRule.conditionDetails?.days || existingRule.conditionDetails?.value || '15'),

        actionType: existingRule.actionDetails?.type || 'generar_alerta',
        assignedTo: existingRule.responsible || 'Área Contable / Finanzas',
        actionPriority: existingRule.priority || 'Alta',
        deadline: '24 horas hábiles',
        channel: existingRule.actionDetails?.channel || 'Notificación en plataforma',
        templateMessage: existingRule.actionDetails?.template || 'Aviso automático generado por regla de control SIAO.',

        scopeSede: existingRule.scope || activeSedeName,
        programScope: 'Todos los programas',
        userType: 'Estudiantes activos',
        responsibleRole: existingRule.responsible || 'Coordinación Académica',
      });
    } else {
      setFormData((prev) => ({ ...prev, scopeSede: activeSedeName }));
    }
    setStep(1);
    setDuplicateError(null);
  }, [existingRule, isOpen, activeSedeName]);

  if (!isOpen) return null;

  // Validation before going from Step 1 to Step 2
  const handleNextFromStep1 = () => {
    if (!formData.name.trim()) {
      setDuplicateError('El nombre de la regla no puede estar vacío.');
      return;
    }

    const existingRules = dataStore.getRules();
    const isDuplicate = existingRules.some(
      (r) => r.name.trim().toLowerCase() === formData.name.trim().toLowerCase() && r.id !== existingRule?.id
    );

    if (isDuplicate) {
      setDuplicateError('Ya existe una regla automática registrada con este mismo nombre. Por favor, elige un nombre único.');
      return;
    }

    setDuplicateError(null);
    setStep(2);
  };

  const getConditionText = () => {
    const found = CONDITION_PRESETS.find((c) => c.id === formData.conditionType);
    if (!found) return 'Condición personalizada seleccionada';
    return found.template(formData.conditionValue);
  };

  const getActionObj = () => {
    return ACTION_PRESETS.find((a) => a.id === formData.actionType) || ACTION_PRESETS[0];
  };

  const isCurrentActionSensitive = () => {
    return getActionObj().isSensitive;
  };

  const handleSaveRule = (finalStatus: 'Activo' | 'Borrador') => {
    const condText = getConditionText();
    const actionObj = getActionObj();
    const actionSummaryText = `${actionObj.label} (${formData.assignedTo})`;

    if (existingRule) {
      dataStore.updateRule(existingRule.id, {
        name: formData.name.trim(),
        description: formData.description.trim(),
        module: formData.module,
        priority: formData.priority,
        status: finalStatus,
        conditionSummary: `Cuando ${condText.toLowerCase()}`,
        actionSummary: actionSummaryText,
        conditionDetails: {
          type: formData.conditionType,
          value: formData.conditionValue,
          days: Number(formData.conditionValue) || undefined,
        },
        actionDetails: {
          type: formData.actionType,
          assignedTo: formData.assignedTo,
          channel: formData.channel,
          template: formData.templateMessage,
          isSensitive: actionObj.isSensitive,
        },
        scope: formData.scopeSede,
        responsible: formData.assignedTo,
        isSensitive: actionObj.isSensitive,
      });
      onSuccess(`Regla "${formData.name}" actualizada con éxito.`);
    } else {
      dataStore.createRule({
        name: formData.name.trim(),
        description: formData.description.trim() || 'Regla automática configurada desde el asistente de automatización SIAO.',
        module: formData.module,
        priority: formData.priority,
        status: finalStatus,
        conditionSummary: `Cuando ${condText.toLowerCase()}`,
        actionSummary: actionSummaryText,
        conditionDetails: {
          type: formData.conditionType,
          value: formData.conditionValue,
          days: Number(formData.conditionValue) || undefined,
        },
        actionDetails: {
          type: formData.actionType,
          assignedTo: formData.assignedTo,
          channel: formData.channel,
          template: formData.templateMessage,
          isSensitive: actionObj.isSensitive,
        },
        scope: formData.scopeSede,
        responsible: formData.assignedTo,
        frequency: 'Diaria (08:00)',
        createdDate: new Date().toLocaleDateString('es-ES'),
        lastRun: 'Aún no ejecutada',
        lastRunResult: finalStatus === 'Activo' ? 'Programada para próxima evaluación' : 'En estado borrador',
        totalRuns: 0,
        errorCount: 0,
        isSensitive: actionObj.isSensitive,
      });
      onSuccess(`Regla "${formData.name}" creada correctamente en estado ${finalStatus}.`);
    }

    onClose();
  };

  const stepsHeader = [
    { num: 1, title: 'Información' },
    { num: 2, title: 'Condición' },
    { num: 3, title: 'Acción' },
    { num: 4, title: 'Alcance' },
    { num: 5, title: 'Revisión' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/70 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden text-xs flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-[#0E1B3A] text-white flex justify-between items-center shrink-0 border-b border-[#1D395D]">
          <div className="flex items-center gap-2.5">
            <Sliders className="w-5 h-5 text-[#F0DD00]" />
            <div>
              <h3 className="font-extrabold text-sm text-slate-100">
                {existingRule ? 'Editar Regla Automática' : 'Nueva Regla Automática'}
              </h3>
              <p className="text-[11px] text-slate-300">Formulario guiado en 5 pasos • SIAO ESAM</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-300 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Stepper Navigation */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 shrink-0">
          <div className="flex items-center justify-between">
            {stepsHeader.map((s) => {
              const isActive = step === s.num;
              const isDone = step > s.num;
              return (
                <div key={s.num} className="flex items-center gap-2">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[11px] transition-all ${
                      isDone
                        ? 'bg-emerald-600 text-white'
                        : isActive
                        ? 'bg-[#0E1B3A] text-[#F0DD00] ring-2 ring-[#0E1B3A]/20'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {isDone ? <Check className="w-3.5 h-3.5" /> : s.num}
                  </div>
                  <span className={`text-[11px] font-bold hidden sm:inline ${isActive ? 'text-[#0E1B3A]' : isDone ? 'text-emerald-700' : 'text-slate-500'}`}>
                    {s.title}
                  </span>
                  {s.num < 5 && <ChevronRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline ml-1" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Body - Scrollable */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* STEP 1: INFORMACIÓN */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3 bg-indigo-50/80 border border-indigo-100 rounded-xl text-[11px] text-indigo-900 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <p>
                  Define la identificación principal de la regla. Asegúrate de asignar un nombre único y descriptivo para su fácil localización.
                </p>
              </div>

              {duplicateError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{duplicateError}</span>
                </div>
              )}

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">Nombre de la regla automática *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (duplicateError) setDuplicateError(null);
                  }}
                  placeholder="Ej: Notificación preventiva por mora superior a 15 días"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] text-xs font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">Descripción u objetivo</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Explica brevemente la finalidad operativa de esta regla..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] text-xs text-slate-800"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-extrabold text-[#0E1B3A] block mb-1">Módulo operativo relacionado *</label>
                  <select
                    value={formData.module}
                    onChange={(e) => setFormData({ ...formData, module: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-medium text-slate-800"
                  >
                    <option value="Contabilidad">Contabilidad & Mora</option>
                    <option value="Admisiones">Admisiones & Postulantes</option>
                    <option value="Coordinación">Coordinación Académica</option>
                    <option value="Documentación">Documentación & Expediente</option>
                    <option value="Sistemas">Sistemas & Auditoría</option>
                  </select>
                </div>

                <div>
                  <label className="font-extrabold text-[#0E1B3A] block mb-1">Prioridad de evaluación</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-medium text-slate-800"
                  >
                    <option value="Alta">Alta (Evaluación urgente)</option>
                    <option value="Media">Media (Evaluación rutinaria)</option>
                    <option value="Baja">Baja (Evaluación diferida)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">Estado inicial al guardar</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, initialStatus: 'Activo' })}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      formData.initialStatus === 'Activo'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold">Activa inmediatamente</div>
                      <div className="text-[10px] opacity-80">Comenzará a evaluarse de inmediato</div>
                    </div>
                    {formData.initialStatus === 'Activo' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, initialStatus: 'Borrador' })}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      formData.initialStatus === 'Borrador'
                        ? 'bg-amber-50 border-amber-500 text-amber-900 font-bold'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-extrabold">Guardar como Borrador</div>
                      <div className="text-[10px] opacity-80">Podrás completarla o activarla después</div>
                    </div>
                    {formData.initialStatus === 'Borrador' && <CheckCircle2 className="w-4 h-4 text-amber-600" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: CONDICIÓN */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3 bg-indigo-50/80 border border-indigo-100 rounded-xl text-[11px] text-indigo-900 flex items-start gap-2.5">
                <Sliders className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <p>
                  Selecciona la condición desencadenante y ajusta los parámetros temporales o cuantitativos.
                </p>
              </div>

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">Regla de condición predefinida</label>
                <select
                  value={formData.conditionType}
                  onChange={(e) => setFormData({ ...formData, conditionType: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-bold text-slate-800"
                >
                  {CONDITION_PRESETS.map((cp) => (
                    <option key={cp.id} value={cp.id}>
                      {cp.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">
                  Parámetro numérico / Plazo en días o valor objetivo
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={formData.conditionValue}
                    onChange={(e) => setFormData({ ...formData, conditionValue: e.target.value })}
                    placeholder="Ej: 15"
                    className="w-32 p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-bold text-slate-800 text-center"
                  />
                  <span className="text-slate-500 font-medium">unidades / días / puntos</span>
                </div>
              </div>

              {/* Comprehensible Preview Box */}
              <div className="p-4 bg-slate-900 text-white rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] uppercase font-bold text-[#F0DD00] tracking-wider">
                  Vista preliminar en lenguaje comprensible:
                </span>
                <p className="text-xs font-semibold text-slate-100">
                  “Cuando {getConditionText().toLowerCase()}”
                </p>
              </div>
            </div>
          )}

          {/* STEP 3: ACCIÓN */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3 bg-indigo-50/80 border border-indigo-100 rounded-xl text-[11px] text-indigo-900 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <p>
                  Establece la acción automática que ejecutará el sistema cuando la condición se cumpla.
                </p>
              </div>

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">Acción automática a ejecutar *</label>
                <select
                  value={formData.actionType}
                  onChange={(e) => setFormData({ ...formData, actionType: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-bold text-slate-800"
                >
                  {ACTION_PRESETS.map((ap) => (
                    <option key={ap.id} value={ap.id}>
                      {ap.label} {ap.isSensitive ? ' (Acción Sensible)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sensitive Action Warning Banner */}
              {isCurrentActionSensitive() && (
                <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-xl text-amber-900 flex items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold block text-xs">Acción clasificada como SENSIBLE</span>
                    <p className="text-[11px] text-amber-800 mt-0.5">
                      Esta acción requiere revisión y confirmación humana. No se ejecutará de forma autónoma sin la validación explícita de un responsable autorizado.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-extrabold text-[#0E1B3A] block mb-1">Responsable o Rol asignado</label>
                  <select
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-medium text-slate-800"
                  >
                    <option value="Área Contable / Finanzas">Área Contable / Finanzas</option>
                    <option value="Coordinación Académica">Coordinación Académica</option>
                    <option value="Asesores de Admisiones">Asesores de Admisiones</option>
                    <option value="Secretaría General / Registro">Secretaría General / Registro</option>
                    <option value="Administración de Sede">Administración de Sede</option>
                  </select>
                </div>

                <div>
                  <label className="font-extrabold text-[#0E1B3A] block mb-1">Plazo de atención de la acción</label>
                  <select
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-medium text-slate-800"
                  >
                    <option value="Inmediato (Mismo día)">Inmediato (Mismo día)</option>
                    <option value="24 horas hábiles">24 horas hábiles</option>
                    <option value="3 días hábiles">3 días hábiles</option>
                    <option value="5 días hábiles">5 días hábiles</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">Canal de notificación preferente</label>
                <select
                  value={formData.channel}
                  onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-medium text-slate-800"
                >
                  <option value="Notificación en plataforma">Notificación en plataforma</option>
                  <option value="Correo institucional">Correo institucional</option>
                  <option value="Mensaje interno SIAO">Mensaje interno SIAO</option>
                </select>
              </div>

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">Mensaje o plantilla sugerida</label>
                <textarea
                  rows={2}
                  value={formData.templateMessage}
                  onChange={(e) => setFormData({ ...formData, templateMessage: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] text-xs text-slate-800 font-mono"
                />
              </div>
            </div>
          )}

          {/* STEP 4: ALCANCE */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3 bg-indigo-50/80 border border-indigo-100 rounded-xl text-[11px] text-indigo-900 flex items-start gap-2.5">
                <Layers className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <p>
                  Delimita la jurisdicción y el alcance de aplicación dentro del contexto de la sede actual.
                </p>
              </div>

              <div>
                <label className="font-extrabold text-[#0E1B3A] block mb-1">Sede de aplicación (Legible) *</label>
                <input
                  type="text"
                  readOnly
                  value={formData.scopeSede}
                  className="w-full p-2.5 bg-slate-100 border border-slate-300 rounded-xl text-slate-700 font-extrabold cursor-not-allowed"
                />
                <p className="text-[10px] text-slate-500 mt-1">
                  La regla sólo afectará registros autorizados pertenecientes a la sede activa ({formData.scopeSede}).
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-extrabold text-[#0E1B3A] block mb-1">Programa académico objetivo</label>
                  <select
                    value={formData.programScope}
                    onChange={(e) => setFormData({ ...formData, programScope: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-medium text-slate-800"
                  >
                    <option value="Todos los programas">Todos los programas de la sede</option>
                    <option value="Maestría en Administración de Empresas (MBA)">Maestría en Administración de Empresas (MBA)</option>
                    <option value="Diplomado en Docencia Universitaria">Diplomado en Docencia Universitaria</option>
                    <option value="Maestría en Finanzas Corporativas">Maestría en Finanzas Corporativas</option>
                    <option value="Diplomado en Marketing Digital">Diplomado en Marketing Digital</option>
                  </select>
                </div>

                <div>
                  <label className="font-extrabold text-[#0E1B3A] block mb-1">Tipo de usuario afectado</label>
                  <select
                    value={formData.userType}
                    onChange={(e) => setFormData({ ...formData, userType: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-[#0E1B3A] font-medium text-slate-800"
                  >
                    <option value="Estudiantes activos">Estudiantes activos</option>
                    <option value="Postulantes">Postulantes e Inscriptos</option>
                    <option value="Docentes">Docentes</option>
                    <option value="Personal Administrativo">Personal Administrativo</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 5: REVISIÓN */}
          {step === 5 && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="p-3.5 bg-[#0E1B3A] text-white rounded-xl border border-[#1D395D] flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-[#F0DD00] uppercase tracking-wider">Revisión Final de Configuración</span>
                  <h4 className="font-black text-sm text-slate-100">{formData.name}</h4>
                </div>
                <span
                  className={`px-2.5 py-1 text-[10px] font-extrabold rounded-full ${
                    formData.initialStatus === 'Activo' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {formData.initialStatus === 'Activo' ? 'Estado Inicial: Activo' : 'Estado Inicial: Borrador'}
                </span>
              </div>

              {/* Readable Summary Card */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3 text-xs">
                <div>
                  <span className="text-slate-500 font-bold text-[10px] uppercase block">Módulo & Prioridad</span>
                  <span className="font-extrabold text-slate-800">
                    {formData.module} • Prioridad {formData.priority}
                  </span>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                  <span className="text-indigo-800 font-extrabold text-[10px] uppercase block">Cuando (Condición Trigger):</span>
                  <p className="font-semibold text-slate-900">
                    {getConditionText()}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-lg border border-slate-200 space-y-1">
                  <span className="text-emerald-800 font-extrabold text-[10px] uppercase block">Entonces (Acción Automática):</span>
                  <p className="font-semibold text-slate-900">
                    {getActionObj().label} — Asignado a <strong>{formData.assignedTo}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-slate-500 block">Alcance Sede:</span>
                    <strong className="text-slate-800">{formData.scopeSede}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Programa:</span>
                    <strong className="text-slate-800">{formData.programScope}</strong>
                  </div>
                </div>

                {isCurrentActionSensitive() && (
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>
                      <strong>Acción Sensible:</strong> Esta acción requiere revisión y confirmación humana antes de aplicarse.
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 shrink-0 flex items-center justify-between gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold flex items-center gap-1 transition-all"
            >
              <ChevronLeft className="w-4 h-4" /> Volver
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-all"
            >
              Cancelar
            </button>
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={() => {
                if (step === 1) handleNextFromStep1();
                else setStep(step + 1);
              }}
              className="px-5 py-2 bg-[#0E1B3A] hover:bg-[#1D395D] text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
            >
              Siguiente paso <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSaveRule('Borrador')}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-all"
              >
                Guardar como borrador
              </button>
              <button
                type="button"
                onClick={() => handleSaveRule('Activo')}
                className="px-5 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl font-bold flex items-center gap-1.5 shadow-md transition-all active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" /> Activar regla
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
