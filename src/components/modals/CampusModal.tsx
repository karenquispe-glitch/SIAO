import React, { useState } from 'react';
import { X, MapPin, CheckCircle2 } from 'lucide-react';
import { dataStore } from '../../services/dataStore';

interface CampusModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const CampusModal: React.FC<CampusModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    city: 'Santa Cruz',
    capacity: '1,000 Alumnos',
    classrooms_count: 12,
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    dataStore.createCampus({
      name: formData.name,
      city: formData.city,
      capacity: formData.capacity,
      status: 'Operativa',
      classrooms_count: formData.classrooms_count,
    });

    onSuccess(`La sede "${formData.name}" fue registrada e integrada correctamente.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/60 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl max-w-lg w-full overflow-hidden text-xs">
        <div className="px-5 py-4 bg-[#0E1B3A] text-white flex justify-between items-center border-b border-[#2D4F7D]">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#F0DD00]" />
            <h3 className="font-bold text-sm">Registrar Nueva Sede Institucional ESAM</h3>
          </div>
          <button onClick={onClose} className="text-[#D9E1EC] hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Nombre y Dirección de la Sede *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Sede Santa Cruz Norte - Av. Banzer"
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Ciudad</label>
              <select
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              >
                <option value="Santa Cruz">Santa Cruz</option>
                <option value="La Paz">La Paz</option>
                <option value="Cochabamba">Cochabamba</option>
                <option value="Sucre">Sucre</option>
                <option value="Tarija">Tarija</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Capacidad Estimada</label>
              <input
                type="text"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                placeholder="Ej: 1,200 Alumnos"
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Número de Aulas Operativas</label>
            <input
              type="number"
              value={formData.classrooms_count}
              onChange={(e) => setFormData({ ...formData, classrooms_count: parseInt(e.target.value) || 0 })}
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#EEF2F7]">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-[#EEF2F7] text-[#0E1B3A] rounded-xl font-bold hover:bg-[#D9E1EC]">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl font-bold flex items-center gap-1 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-[#F0DD00]" /> Registrar Sede
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
