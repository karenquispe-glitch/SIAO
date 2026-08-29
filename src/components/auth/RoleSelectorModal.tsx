import React from 'react';
import { Shield, ArrowRight, UserCheck, X } from 'lucide-react';
import { Role, RoleCode } from '../../types/auth';

interface RoleSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  roles: Role[];
  activeRole: RoleCode;
  onSelectRole: (roleCode: RoleCode) => void;
}

export const RoleSelectorModal: React.FC<RoleSelectorModalProps> = ({
  isOpen,
  onClose,
  roles,
  activeRole,
  onSelectRole,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0E1B3A]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border border-[#D9E1EC] rounded-3xl max-w-lg w-full p-6 sm:p-8 text-[#1B2B44] relative shadow-2xl">
        
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#5D6B82] hover:text-[#1B2B44] p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-[#1D395D]/10 text-[#1D395D] border border-[#1D395D]/20 rounded-2xl flex items-center justify-center font-bold">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1B2B44]">Selección de Perfil Autorizado</h3>
            <p className="text-xs text-[#5D6B82]">Su usuario posee múltiples roles asignados en ESAM SIAO</p>
          </div>
        </div>

        <p className="text-xs text-[#5D6B82] leading-relaxed mb-4">
          Seleccione el contexto operativo con el cual desea interactuar. El menú dinámico y los permisos se actualizarán en consecuencia.
        </p>

        <div className="space-y-3">
          {roles.map((role) => {
            const isSelected = activeRole === role.code;
            return (
              <button
                key={role.id}
                onClick={() => onSelectRole(role.code)}
                className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between group ${
                  isSelected
                    ? 'bg-[#1D395D]/10 border-[#1D395D] text-[#1B2B44] shadow-md'
                    : 'bg-[#F5F7FA] border-[#D9E1EC] text-[#5D6B82] hover:border-[#1D395D] hover:bg-[#EEF2F7]'
                }`}
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Shield className={`w-4 h-4 ${isSelected ? 'text-[#1D395D]' : 'text-[#5D6B82]'}`} />
                    <span className="font-bold text-xs text-[#1B2B44]">{role.name}</span>
                    {isSelected && (
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-[#1D395D] text-[#F0DD00] rounded-full">
                        Activo
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[#5D6B82] pl-6">{role.description}</p>
                </div>
                <ArrowRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isSelected ? 'text-[#1D395D]' : 'text-[#5D6B82]'}`} />
              </button>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-[#D9E1EC] text-[11px] text-[#5D6B82] text-center">
          Únicamente se muestran los roles formalmente otorgados por la Administración de ESAM Santa Cruz.
        </div>

      </div>
    </div>
  );
};
