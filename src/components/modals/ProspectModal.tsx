import React, { useState } from 'react';
import { X, UserPlus, CheckCircle2 } from 'lucide-react';
import { dataStore } from '../../services/dataStore';

interface ProspectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const ProspectModal: React.FC<ProspectModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    program: 'Maestría en Administración de Empresas (MBA)',
    channel: 'Meta Ads',
    agent: 'Carlos Mendoza',
    phone: '',
    email: '',
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    dataStore.createProspect({
      name: formData.name,
      program: formData.program,
      channel: formData.channel,
      agent: formData.agent,
      status: 'Nuevo',
      last_contact: 'Hoy mismo',
      phone: formData.phone,
      email: formData.email,
    });

    onSuccess(`El prospecto "${formData.name}" fue asignado a ${formData.agent} correctamente.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/60 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl max-w-lg w-full overflow-hidden text-xs">
        <div className="px-5 py-4 bg-[#0E1B3A] text-white flex justify-between items-center border-b border-[#2D4F7D]">
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#F0DD00]" />
            <h3 className="font-bold text-sm">Registrar Nuevo Prospecto / Lead ESAM</h3>
          </div>
          <button onClick={onClose} className="text-[#D9E1EC] hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Nombre Completo *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej: Marcelo Quiroga Santa Cruz"
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Teléfono / WhatsApp</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="Ej: 77210982"
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              />
            </div>
            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Correo Electrónico</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="ejemplo@correo.com"
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Programa de Interés</label>
            <select
              value={formData.program}
              onChange={(e) => setFormData({ ...formData, program: e.target.value })}
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            >
              <option value="Maestría en Administración de Empresas (MBA)">Maestría en Administración de Empresas (MBA)</option>
              <option value="Diplomado en Docencia Universitaria">Diplomado en Docencia Universitaria</option>
              <option value="Maestría en Finanzas Corporativas">Maestría en Finanzas Corporativas</option>
              <option value="Diplomado en Marketing Digital">Diplomado en Marketing Digital</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Canal de Capta</label>
              <select
                value={formData.channel}
                onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              >
                <option value="Meta Ads">Meta Ads (FB/IG)</option>
                <option value="Google Search">Google Search</option>
                <option value="Feria Educativa">Feria Educativa</option>
                <option value="Recomendado">Recomendado / Orgánico</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Asesor Asignado</label>
              <select
                value={formData.agent}
                onChange={(e) => setFormData({ ...formData, agent: e.target.value })}
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              >
                <option value="Carlos Mendoza">Carlos Mendoza</option>
                <option value="Laura Benítez">Laura Benítez</option>
                <option value="Lic. María Torres">Lic. María Torres</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#EEF2F7]">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-[#EEF2F7] text-[#0E1B3A] rounded-xl font-bold hover:bg-[#D9E1EC]">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-[#1D395D] hover:bg-[#2D4F7D] text-white rounded-xl font-bold flex items-center gap-1 shadow-sm">
              <CheckCircle2 className="w-4 h-4 text-[#F0DD00]" /> Registrar Prospecto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
