import React, { useState, useMemo } from 'react';
import { 
  Search, 
  GraduationCap, 
  BookMarked
} from 'lucide-react';
import { FULL_STUDENTS_DATABASE } from '../../data/mockStudentDatabase';
import { User as AuthUser } from '../../types/auth';

interface StudentsIndexProps {
  user: AuthUser;
  onSelectStudent: (studentId: string, enrollmentId?: string) => void;
}

export const StudentsIndex: React.FC<StudentsIndexProps> = ({ user, onSelectStudent }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProgram, setSelectedProgram] = useState('todos');
  const [selectedStatus, setSelectedStatus] = useState('todos');

  // Filtered Students List
  const filteredStudents = useMemo(() => {
    return FULL_STUDENTS_DATABASE.filter((student) => {
      // Find active or primary enrollment
      const activeEnrollment = student.enrollments.find((e) => e.is_active) || student.enrollments[0];

      const normalizeText = (val: unknown) => String(val ?? '').trim().toLowerCase();
      const term = normalizeText(searchTerm);

      const matchesSearch = 
        normalizeText((student as any).fullName || (student as any).full_name).includes(term) ||
        normalizeText(student?.student_code).includes(term) ||
        normalizeText((student as any).dni || (student as any).ci).includes(term) ||
        (activeEnrollment && normalizeText(activeEnrollment?.enrollment_code).includes(term));

      const matchesProgram = selectedProgram === 'todos' || (activeEnrollment && activeEnrollment.program_name.includes(selectedProgram));
      const matchesStatus = selectedStatus === 'todos' || (activeEnrollment && activeEnrollment.status === selectedStatus);

      return matchesSearch && matchesProgram && matchesStatus;
    });
  }, [searchTerm, selectedProgram, selectedStatus]);

  // Check if current user has permission to view risk levels
  const userRoleCode = user.role?.code || user.roles?.[0]?.code || user.primary_role_code;
  const canViewRisk = userRoleCode === 'administrador' || userRoleCode === 'gerencia' || userRoleCode === 'coordinacion_academica' || userRoleCode === 'admisiones';

  return (
    <div className="space-y-6 select-none">
      {/* Header Banner */}
      <div className="bg-[#0E1B3A] text-white p-6 rounded-2xl border border-[#2D4F7D] shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[10px] font-bold bg-[#F0DD00] text-[#0E1B3A] rounded-full uppercase">
              SIAO ESAM / Admisiones & Registro
            </span>
            <span className="text-xs text-[#D9E1EC] font-mono">
              Ruta GET /admisiones/estudiantes
            </span>
          </div>
          <h2 className="text-2xl font-black text-white flex items-center gap-2">
            <GraduationCap className="w-7 h-7 text-[#F0DD00]" />
            Directorio de Estudiantes Registrados
          </h2>
          <p className="text-xs text-[#D9E1EC] mt-1 max-w-2xl">
            Gestión consolidada de estudiantes matriculados, inscripciones históricas, sedes y responsable asignado en ESAM Santa Cruz.
          </p>
        </div>

        <div className="flex items-center gap-3 bg-[#1D395D] p-3.5 rounded-xl border border-[#2D4F7D] font-mono text-xs">
          <div className="text-right">
            <span className="text-[#D9E1EC] text-[10px] uppercase font-bold block">Total Estudiantes</span>
            <strong className="text-white text-base">{FULL_STUDENTS_DATABASE.length} registros</strong>
          </div>
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Search Bar */}
          <div className="md:col-span-1 relative">
            <Search className="w-4 h-4 text-[#5D6B82] absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por Nombre, CI o Código..."
              className="w-full pl-9 pr-4 py-2.5 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs text-[#0E1B3A] placeholder:text-[#5D6B82] focus:outline-none focus:border-[#1D395D]"
            />
          </div>

          {/* Program Filter */}
          <div>
            <select
              value={selectedProgram}
              onChange={(e) => setSelectedProgram(e.target.value)}
              className="w-full py-2.5 px-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs text-[#0E1B3A] focus:outline-none focus:border-[#1D395D] font-medium"
            >
              <option value="todos">Todos los Programas Académicos</option>
              <option value="Maestría">Maestría en Administración</option>
              <option value="Diplomado">Diplomado en Educación</option>
              <option value="Medicina">Medicina Humana</option>
              <option value="Ingeniería">Ingeniería de Sistemas</option>
              <option value="Derecho">Derecho</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full py-2.5 px-3 bg-[#F5F7FA] border border-[#D9E1EC] rounded-xl text-xs text-[#0E1B3A] focus:outline-none focus:border-[#1D395D] font-medium"
            >
              <option value="todos">Todos los Estados</option>
              <option value="Activo">Activo</option>
              <option value="En Riesgo">En Riesgo</option>
              <option value="Graduado">Graduado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Students Data Table */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm overflow-hidden">
        <div className="p-4 bg-[#F5F7FA] border-b border-[#D9E1EC] flex justify-between items-center text-xs">
          <span className="font-bold text-[#0E1B3A]">
            Listado de Estudiantes ({filteredStudents.length} resultados)
          </span>
          <span className="text-[#5D6B82] font-mono text-[11px]">
            Mostrando información estructurada por inscripción activa
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EEF2F7] text-[#0E1B3A] font-bold uppercase text-[10px] tracking-wider border-b border-[#D9E1EC]">
              <tr>
                <th className="p-3.5">Código / CI</th>
                <th className="p-3.5">Estudiante</th>
                <th className="p-3.5">Programa Activo</th>
                <th className="p-3.5">Sede & Modalidad</th>
                <th className="p-3.5">Gestión</th>
                <th className="p-3.5">Estado</th>
                <th className="p-3.5">Etapa Actual</th>
                <th className="p-3.5">Responsable</th>
                {canViewRisk && <th className="p-3.5">Nivel de Riesgo</th>}
                <th className="p-3.5">Última Interacción</th>
                <th className="p-3.5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7] font-sans">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => {
                  const activeEnrollment = student.enrollments.find((e) => e.is_active) || student.enrollments[0];
                  
                  return (
                    <tr key={student.id} className="hover:bg-[#EEF2F7]/60 transition-colors">
                      <td className="p-3.5 font-mono text-[11px] font-bold text-[#0E1B3A]">
                        {student.student_code}
                        <span className="block text-[10px] text-[#5D6B82] font-normal">CI: {student.dni}</span>
                      </td>

                      <td className="p-3.5">
                        <div className="font-bold text-[#0E1B3A]">{student.fullName}</div>
                        <div className="text-[11px] text-[#5D6B82]">{student.email}</div>
                      </td>

                      <td className="p-3.5">
                        <span className="font-bold text-[#1D395D] block">{activeEnrollment.program_name}</span>
                        {student.enrollments.length > 1 && (
                          <span className="inline-block mt-0.5 px-2 py-0.2 bg-[#F0DD00]/20 text-[#0E1B3A] text-[9px] font-bold rounded-full">
                            +{student.enrollments.length - 1} Inscripción Histórica
                          </span>
                        )}
                      </td>

                      <td className="p-3.5">
                        <div className="text-[#0E1B3A] font-medium">{activeEnrollment.campus_name}</div>
                        <div className="text-[10px] text-[#5D6B82] font-mono">{activeEnrollment.modality_name}</div>
                      </td>

                      <td className="p-3.5 font-mono font-bold text-[#0E1B3A]">
                        {activeEnrollment.gestion}
                      </td>

                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${
                          activeEnrollment.status === 'Activo' ? 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30' :
                          activeEnrollment.status === 'En Riesgo' ? 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/30' :
                          activeEnrollment.status === 'Graduado' ? 'bg-[#1D395D]/10 text-[#1D395D] border-[#1D395D]/30' :
                          'bg-[#EEF2F7] text-[#5D6B82] border-[#D9E1EC]'
                        }`}>
                          {activeEnrollment.status}
                        </span>
                      </td>

                      <td className="p-3.5 text-[#0E1B3A] font-medium">
                        {activeEnrollment.current_stage_name}
                      </td>

                      <td className="p-3.5 text-[#0E1B3A]">
                        {activeEnrollment.responsible_user_name}
                      </td>

                      {canViewRisk && (
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${
                            activeEnrollment.gpa < 11 || activeEnrollment.status === 'En Riesgo'
                              ? 'bg-[#DC2626]/10 text-[#DC2626] border-[#DC2626]/30'
                              : 'bg-[#16A34A]/10 text-[#16A34A] border-[#16A34A]/30'
                          }`}>
                            {activeEnrollment.status === 'En Riesgo' ? 'Alto' : 'Bajo'}
                          </span>
                        </td>
                      )}

                      <td className="p-3.5 text-[#5D6B82] text-[11px] font-mono">
                        {activeEnrollment.last_interaction_date}
                      </td>

                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => onSelectStudent(student.id, activeEnrollment.id)}
                          className="px-3 py-1.5 bg-[#1D395D] hover:bg-[#2D4F7D] text-white font-bold text-[11px] rounded-lg shadow-sm transition-all flex items-center gap-1 ml-auto"
                        >
                          <BookMarked className="w-3.5 h-3.5 text-[#F0DD00]" />
                          Ver expediente
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11} className="p-8 text-center text-[#5D6B82] text-xs">
                    No se encontraron estudiantes con los criterios de búsqueda aplicados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
