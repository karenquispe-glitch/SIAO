import React, { useState } from 'react';
import { X, BookOpen, CheckCircle2 } from 'lucide-react';
import { dataStore } from '../../services/dataStore';

interface ProgramModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const ProgramModal: React.FC<ProgramModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    level: 'Posgrado',
    campus_assigned: 'Santa Cruz Central',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    dataStore.createProgram({
      name: formData.name,
      code: formData.code || `PRG-${Math.floor(100 + Math.random() * 900)}`,
      level: formData.level,
      students_count: 0,
      status: 'Activo',
      campus_assigned: formData.campus_assigned,
    });

    onSuccess(`El programa académico "${formData.name}" fue registrado correctamente.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/60 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl max-w-lg w-full overflow-hidden text-xs">
        <div className="px-5 py-4 bg-[#0E1B3A] text-white flex justify-between items-center border-b border-[#2D4F7D]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#F0DD00]" />
            <h3 className="font-bold text-sm">Registrar Nuevo Programa Académico ESAM</h3>
          </div>
          <button onClick={onClose} className="text-[#D9E1EC] hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Nombre del Programa *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Maestría en Inteligencia Artificial y Big Data"
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Código Identificador</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                placeholder="IA-PG"
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              />
            </div>
            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Nivel Académico</label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              >
                <option value="Posgrado">Posgrado</option>
                <option value="Diplomado">Diplomado</option>
                <option value="Especialidad">Especialidad</option>
                <option value="Doctorado">Doctorado</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Sede Principal Asignada</label>
            <select
              value={formData.campus_assigned}
              onChange={(e) => setFormData({ ...formData, campus_assigned: e.target.value })}
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            >
              <option value="Santa Cruz Central">Sede Santa Cruz Central</option>
              <option value="Santa Cruz Equipetrol">Sede Santa Cruz Equipetrol</option>
              <option value="La Paz Central">Sede La Paz Central</option>
              <option value="Cochabamba">Sede Cochabamba</option>
            </select>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#EEF2F7]">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-[#EEF2F7] text-[#0E1B3A] rounded-xl font-bold hover:bg-[#D9E1EC]">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl font-bold flex items-center gap-1 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-[#F0DD00]" /> Guardar Programa
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
