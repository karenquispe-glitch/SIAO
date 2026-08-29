import React, { useState } from 'react';
import { 
  GraduationCap, 
  Upload, 
  Clock, 
  CheckCircle2, 
  Bell, 
  Sparkles, 
  FileCheck
} from 'lucide-react';
import { User as UserType } from '../../types/auth';

interface ApplicantPortalDashboardProps {
  user: UserType;
  currentSubView?: string;
}

export const ApplicantPortalDashboard: React.FC<ApplicantPortalDashboardProps> = ({
  user,
  currentSubView = 'applicant-portal-inscription',
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadSuccess, setUploadSuccess] = useState<boolean>(false);

  const [aiQuery, setAiQuery] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const handleSimulatedUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsUploading(true);
    setUploadProgress(20);

    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setUploadSuccess(true);
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  const handleAiAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    setAiResponse('Hola postulante. Tu Cédula de Identidad (CI), Formulario de Inscripción y Comprobante de Pago han sido validados con éxito (Conforme) en ESAM Santa Cruz. Solamente falta adjuntar tu Diploma Académico / Título en Provisión Nacional para completar el 100% de tu expediente posgrado 2026-I.');
  };

  return (
    <div className="space-y-6 select-none">
      {/* Postulante Banner */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full inline-block">
            Portal Oficial de Postulante ESAM 2026
          </span>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#F0DD00]" />
            Bienvenido, {user.name}
          </h2>
          <p className="text-xs text-[#D9E1EC] font-mono">
            Código de Inscripción: POST-2026-9041 | Programa elegido: Maestría en Administración de Empresas (MBA)
          </p>
        </div>

        <div className="p-3 bg-[#1D395D] border border-[#2D4F7D] rounded-xl text-right font-mono text-xs">
          <span className="text-[#F0DD00] font-bold block">Avance Expediente: 80%</span>
          <span className="text-[#D9E1EC] text-[10px]">4 de 5 Requisitos Conformes</span>
        </div>
      </div>

      {/* Subview 1: Mi Inscripción */}
      {(currentSubView === 'applicant-portal-inscription' || currentSubView === 'inscription') && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-[#0E1B3A] border-b border-[#EEF2F7] pb-3 flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-[#1D395D]" />
                Resumen de mi Proceso de Admisión
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
                  <span className="text-[#5D6B82] block">Sede Seleccionada:</span>
                  <span className="font-bold text-[#0E1B3A] text-sm">Sede Santa Cruz</span>
                </div>
                <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
                  <span className="text-[#5D6B82] block">Modalidad de Ingreso:</span>
                  <span className="font-bold text-[#0E1B3A] text-sm">Postulación Directa Posgrado</span>
                </div>
                <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
                  <span className="text-[#5D6B82] block">Fecha de Inicio de Clases:</span>
                  <span className="font-bold text-[#0E1B3A] text-sm">18 de Agosto 2026</span>
                </div>
                <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl">
                  <span className="text-[#5D6B82] block">Asesor Asignado:</span>
                  <span className="font-bold text-[#0E1B3A] text-sm">Lic. Carlos Mendoza</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-[#0E1B3A] border-b border-[#EEF2F7] pb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#1D395D]" />
                Cronograma de Pasos
              </h3>
              <div className="space-y-3 text-xs">
                <div className="flex items-center gap-3 p-3 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl">
                  <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                  <div>
                    <span className="font-bold text-[#0E1B3A] block">1. Registro de Pre-Inscripción</span>
                    <span className="text-[11px] text-[#16A34A]">Completado el 12 de Julio 2026</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-xl">
                  <Clock className="w-5 h-5 text-[#F59E0B] shrink-0 animate-pulse" />
                  <div>
                    <span className="font-bold text-[#0E1B3A] block">2. Carga y Verificación Documental</span>
                    <span className="text-[11px] text-[#F59E0B]">En revisión por Admisiones (Falta Diploma Académico)</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl opacity-60">
                  <div className="w-5 h-5 rounded-full border-2 border-[#5D6B82] shrink-0" />
                  <div>
                    <span className="font-bold text-[#0E1B3A] block">3. Emisión de Matrícula Posgrado</span>
                    <span className="text-[11px] text-[#5D6B82]">Pendiente de completar documentos requeridos</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-md space-y-4">
              <h3 className="text-sm font-bold flex items-center gap-2 text-white">
                <Sparkles className="w-4 h-4 text-[#F0DD00]" />
                Asistente de Postulación IA ESAM
              </h3>
              <p className="text-xs text-[#D9E1EC]">
                ¿Tienes dudas sobre los requisitos de admisión posgrado o las fechas de inicio? Consulta a nuestro asistente.
              </p>
              <form onSubmit={handleAiAsk} className="space-y-2">
                <input
                  type="text"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder="Ej. ¿Qué documentos me faltan?"
                  className="w-full bg-[#1D395D] border border-[#2D4F7D] rounded-xl p-2.5 text-xs text-white placeholder:text-[#5D6B82] outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2 bg-[#F0DD00] hover:bg-[#CDBB00] text-[#0E1B3A] font-bold text-xs rounded-xl shadow transition-all"
                >
                  Consultar
                </button>
              </form>
              {aiResponse && (
                <div className="p-3 bg-[#1D395D] border border-[#2D4F7D] rounded-xl text-xs text-white leading-relaxed font-sans">
                  {aiResponse}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subview 2: Subir Documentos */}
      {(currentSubView === 'applicant-portal-docs' || currentSubView === 'docs') && (
        <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-6">
          <h3 className="text-sm font-bold text-[#0E1B3A] border-b border-[#EEF2F7] pb-3 flex items-center gap-2">
            <Upload className="w-4 h-4 text-[#1D395D]" />
            Carga Digital de Requisitos Documentales ESAM Bolivia
          </h3>

          <form onSubmit={handleSimulatedUpload} className="p-6 border-2 border-dashed border-[#D9E1EC] rounded-2xl bg-[#F5F7FA] text-center space-y-4">
            <Upload className="w-10 h-10 text-[#5D6B82] mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#0E1B3A]">Selecciona o arrastra el documento PDF / JPG</p>
              <p className="text-[11px] text-[#5D6B82]">Requisito pendiente: Diploma Académico o Formulario de Inscripción Firmado</p>
            </div>

            <input
              type="file"
              onChange={(e) => {
                if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
              }}
              className="text-xs text-[#5D6B82] block mx-auto"
            />

            {selectedFile && (
              <p className="text-xs font-bold text-[#1D395D]">Archivo seleccionado: {selectedFile.name}</p>
            )}

            <button
              type="submit"
              disabled={!selectedFile || isUploading}
              className="px-6 py-2.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold text-xs rounded-xl shadow disabled:opacity-50 transition-all"
            >
              {isUploading ? `Subiendo (${uploadProgress}%)...` : 'Subir Documento a Revisión'}
            </button>

            {uploadSuccess && (
              <div className="p-3 bg-[#16A34A]/10 text-[#16A34A] rounded-xl text-xs font-bold border border-[#16A34A]/30">
                ✓ Documento enviado exitosamente. El equipo de Admisiones revisará tu archivo en un plazo máximo de 24 horas.
              </div>
            )}
          </form>

          {/* List of Requirements */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#0E1B3A]">Estado de Requisitos en Tu Expediente de Postgrado:</h4>
            <div className="space-y-2 text-xs">
              <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                <span className="font-bold text-[#0E1B3A]">1. Cédula de Identidad (CI Vigente)</span>
                <span className="px-2.5 py-1 text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] rounded-full border border-[#16A34A]/30">Conforme</span>
              </div>
              <div className="p-3 bg-[#F59E0B]/10 border border-[#F59E0B]/30 rounded-xl flex items-center justify-between">
                <span className="font-bold text-[#0E1B3A]">2. Diploma Académico / Título Universitario</span>
                <span className="px-2.5 py-1 text-[10px] font-bold bg-[#F59E0B]/20 text-[#F59E0B] rounded-full border border-[#F59E0B]/40">En revisión</span>
              </div>
              <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                <span className="font-bold text-[#0E1B3A]">3. Título en Provisión Nacional (TPN)</span>
                <span className="px-2.5 py-1 text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] rounded-full border border-[#16A34A]/30">Conforme</span>
              </div>
              <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                <span className="font-bold text-[#0E1B3A]">4. Formulario de Inscripción Firmado</span>
                <span className="px-2.5 py-1 text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] rounded-full border border-[#16A34A]/30">Conforme</span>
              </div>
              <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                <span className="font-bold text-[#0E1B3A]">5. Comprobante de Pago de Inscripción / Matrícula</span>
                <span className="px-2.5 py-1 text-[10px] font-bold bg-[#16A34A]/10 text-[#16A34A] rounded-full border border-[#16A34A]/30">Conforme</span>
              </div>
              <div className="p-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl flex items-center justify-between">
                <span className="font-bold text-[#5D6B82]">6. Fotografía Digital 4x4 (Configurable Demo)</span>
                <span className="px-2.5 py-1 text-[10px] font-bold bg-[#EEF2F7] text-[#5D6B82] rounded-full border border-[#D9E1EC]">Opcional</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subview 3: Estado de Revisión */}
      {(currentSubView === 'applicant-portal-review' || currentSubView === 'review') && (
        <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#0E1B3A] border-b border-[#EEF2F7] pb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#1D395D]" />
            Bandeja de Validación de Documentos
          </h3>
          <p className="text-xs text-[#5D6B82]">
            Aquí puedes ver las observaciones realizadas por el equipo de Admisiones sobre tus documentos adjuntos.
          </p>

          <div className="space-y-3 text-xs">
            <div className="p-4 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl space-y-1">
              <span className="font-bold text-[#0E1B3A] block">CI_Postulante_2026.pdf</span>
              <p className="text-[11px] text-[#16A34A]">Validado correctamente. Legibilidad 100%.</p>
            </div>
            <div className="p-4 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-xl space-y-1">
              <span className="font-bold text-[#0E1B3A] block">Titulo_Licenciatura_Verificado.pdf</span>
              <p className="text-[11px] text-[#16A34A]">Validado correctamente. Se verificó sello del Ministerio de Educación.</p>
            </div>
          </div>
        </div>
      )}

      {/* Subview 4: Notificaciones */}
      {(currentSubView === 'applicant-portal-notifications' || currentSubView === 'notifications') && (
        <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#0E1B3A] border-b border-[#EEF2F7] pb-3 flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#1D395D]" />
            Notificaciones Institucionales
          </h3>
          <div className="space-y-3 text-xs">
            <div className="p-3 bg-[#EEF2F7] border border-[#D9E1EC] rounded-xl">
              <span className="font-bold text-[#0E1B3A] block">Bienvenido al Proceso de Admisión 2026-I ESAM Santa Cruz</span>
              <p className="text-[#5D6B82] text-[11px] mt-0.5">Tu expediente fue aperturado exitosamente. Recuerda cargar tus documentos restantes antes del 10 de Agosto.</p>
              <span className="text-[10px] text-[#5D6B82] font-mono mt-1 block">Hace 2 días</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
