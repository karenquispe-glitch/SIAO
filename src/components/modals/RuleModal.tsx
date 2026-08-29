import React, { useState } from 'react';
import { X, Sliders, CheckCircle2 } from 'lucide-react';
import { dataStore } from '../../services/dataStore';

interface RuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const RuleModal: React.FC<RuleModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    module: 'Coordinación',
    action: 'Enviar notificación SMS + Registrar alerta',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    dataStore.createRule({
      name: formData.name,
      module: formData.module,
      action: formData.action,
      conditionSummary: 'Evaluación de condición requerida',
      actionSummary: formData.action,
      scope: 'ESAM Santa Cruz',
      responsible: 'Coordinación Académica',
      priority: 'Media',
      frequency: 'Diaria (08:00)',
      status: 'Activo',
      createdDate: new Date().toLocaleDateString('es-ES'),
      lastRun: 'Aún no ejecutada',
      lastRunResult: 'Programada',
      totalRuns: 0,
      errorCount: 0,
    });

    onSuccess(`La regla automática "${formData.name}" fue activada en el sistema.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/60 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl max-w-lg w-full overflow-hidden text-xs">
        <div className="px-5 py-4 bg-[#0E1B3A] text-white flex justify-between items-center border-b border-[#2D4F7D]">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#F0DD00]" />
            <h3 className="font-bold text-sm">Nueva Regla Automática SIAO ESAM</h3>
          </div>
          <button onClick={onClose} className="text-[#D9E1EC] hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Nombre de la Regla Automática *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Detección automática de 2 inasistencias consecutivas"
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Módulo Responsable</label>
            <select
              value={formData.module}
              onChange={(e) => setFormData({ ...formData, module: e.target.value })}
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            >
              <option value="Coordinación">Coordinación Académica</option>
              <option value="Contabilidad">Contabilidad & Mora</option>
              <option value="Admisiones">Admisiones & Embudo</option>
              <option value="Documentación">Documentación & Expediente</option>
            </select>
          </div>

          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Acción Automática a Ejecutar</label>
            <input
              type="text"
              value={formData.action}
              onChange={(e) => setFormData({ ...formData, action: e.target.value })}
              placeholder="Ej: Asignar tarea a tutoria y enviar correo al alumno"
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#EEF2F7]">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-[#EEF2F7] text-[#0E1B3A] rounded-xl font-bold hover:bg-[#D9E1EC]">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl font-bold flex items-center gap-1 shadow-sm">
              <CheckCircle2 className="w-4 h-4" /> Crear Regla
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
