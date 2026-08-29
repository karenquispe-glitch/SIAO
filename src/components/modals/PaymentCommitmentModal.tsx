import React, { useState } from 'react';
import { X, DollarSign, CheckCircle2 } from 'lucide-react';
import { dataStore } from '../../services/dataStore';

interface PaymentCommitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

export const PaymentCommitmentModal: React.FC<PaymentCommitmentModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    student_name: 'Juan Pérez Mendoza',
    program: 'Maestría en Administración de Empresas (MBA)',
    installment: 'Cuota 03 (Junio)',
    debt_amount: 'Bs 1,200.00',
    commitment_date: new Date().toISOString().split('T')[0],
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.student_name.trim()) return;

    dataStore.createCommitment({
      student_name: formData.student_name,
      program: formData.program,
      installment: formData.installment,
      debt_amount: formData.debt_amount,
      commitment_date: formData.commitment_date,
      status: 'Vigente',
    });

    onSuccess(`Compromiso de pago registrado para ${formData.student_name} hasta el ${formData.commitment_date}.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B3A]/60 backdrop-blur-sm p-4 select-none">
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl max-w-lg w-full overflow-hidden text-xs">
        <div className="px-5 py-4 bg-[#0E1B3A] text-white flex justify-between items-center border-b border-[#2D4F7D]">
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-[#F0DD00]" />
            <h3 className="font-bold text-sm">Registrar Compromiso de Pago Financiero ESAM</h3>
          </div>
          <button onClick={onClose} className="text-[#D9E1EC] hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3">
          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Nombre del Estudiante *</label>
            <input
              type="text"
              required
              value={formData.student_name}
              onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
              placeholder="Ej: Juan Pérez Mendoza"
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Programa Académico</label>
            <input
              type="text"
              value={formData.program}
              onChange={(e) => setFormData({ ...formData, program: e.target.value })}
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Cuota / Periodo</label>
              <input
                type="text"
                value={formData.installment}
                onChange={(e) => setFormData({ ...formData, installment: e.target.value })}
                placeholder="Cuota 03"
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              />
            </div>

            <div>
              <label className="font-bold text-[#0E1B3A] block mb-1">Monto de Deuda</label>
              <input
                type="text"
                value={formData.debt_amount}
                onChange={(e) => setFormData({ ...formData, debt_amount: e.target.value })}
                placeholder="Bs 1,200.00"
                className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-[#0E1B3A] block mb-1">Fecha Límite Comprometida *</label>
            <input
              type="date"
              value={formData.commitment_date}
              onChange={(e) => setFormData({ ...formData, commitment_date: e.target.value })}
              className="w-full p-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-[#EEF2F7]">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-[#EEF2F7] text-[#0E1B3A] rounded-xl font-bold hover:bg-[#D9E1EC]">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-[#16A34A] hover:bg-[#15803D] text-white rounded-xl font-bold flex items-center gap-1 shadow-sm">
              <CheckCircle2 className="w-4 h-4" /> Guardar Compromiso
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
