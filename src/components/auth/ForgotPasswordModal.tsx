import React, { useState } from 'react';
import { Mail, CheckCircle2, X, ArrowRight, ShieldCheck } from 'lucide-react';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [email, setEmail] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);

    try {
      await fetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      setIsLoading(false);
      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
      setIsLoading(false);
      setIsSubmitted(true);
    }
  };

  const handleResetForm = () => {
    setIsSubmitted(false);
    setEmail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0E1B3A]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FFFFFF] border border-[#D9E1EC] rounded-3xl max-w-md w-full p-6 sm:p-8 text-[#1B2B44] relative shadow-2xl">
        
        <button
          onClick={handleResetForm}
          className="absolute top-4 right-4 text-[#5D6B82] hover:text-[#1B2B44] p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-[#1D395D]/10 text-[#1D395D] border border-[#1D395D]/20 rounded-2xl flex items-center justify-center font-bold">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#1B2B44]">Recuperación de Contraseña</h3>
            <p className="text-xs text-[#5D6B82]">Servicio de Autenticación ESAM SIAO</p>
          </div>
        </div>

        {isSubmitted ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-12 h-12 bg-[#16A34A]/10 text-[#16A34A] border border-[#16A34A]/30 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-[#1B2B44]">Solicitud Recibida</h4>
            <p className="text-xs text-[#5D6B82] leading-relaxed">
              Si la dirección <strong className="text-[#1D395D]">{email}</strong> se encuentra registrada en el sistema SIAO de ESAM Santa Cruz, se le enviará un enlace temporal seguro para la redefinición de su clave.
            </p>
            <button
              onClick={handleResetForm}
              className="w-full py-2.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold text-xs rounded-xl transition-all mt-2"
            >
              Volver al Inicio de Sesión
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <p className="text-xs text-[#5D6B82] leading-relaxed">
              Ingrese el correo electrónico asociado a su cuenta institucional de ESAM. Por razones de seguridad, no se revelará la existencia previa del correo.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#1B2B44] mb-1">
                Correo Electrónico Registrado:
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#5D6B82] absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="usuario@siao.test"
                  required
                  className="w-full bg-[#F5F7FA] border border-[#D9E1EC] text-xs text-[#1B2B44] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#1D395D] font-medium"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleResetForm}
                className="px-4 py-2 text-xs font-semibold text-[#5D6B82] hover:text-[#1B2B44]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2.5 bg-[#1D395D] hover:bg-[#2D4F7D] font-bold text-xs text-white rounded-xl shadow transition-all flex items-center gap-2"
              >
                {isLoading ? 'Procesando...' : 'Enviar Enlace'}
                <ArrowRight className="w-4 h-4 text-[#F0DD00]" />
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
