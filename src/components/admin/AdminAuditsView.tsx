import React, { useState, useMemo, useEffect } from 'react';
import {
  History,
  Search,
  Filter,
  Download,
  RotateCcw,
  Eye,
  X,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Lock,
  User,
  Calendar,
  Layers,
  Sparkles,
  Info,
  CheckCircle2,
  XCircle,
  Clock,
  Laptop,
  Server,
  Cable,
  Bot,
  KeyRound
} from 'lucide-react';
import { ExtendedAuditLog, getAuditLogsFromStorage } from '../../data/mockAuditDatabase';

interface AdminAuditsViewProps {
  activeSedeName?: string;
  currentUser?: any;
}

export const AdminAuditsView: React.FC<AdminAuditsViewProps> = ({
  activeSedeName = 'ESAM Santa Cruz',
  currentUser,
}) => {
  const [logs, setLogs] = useState<ExtendedAuditLog[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Filter States
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [selectedModule, setSelectedModule] = useState<string>('all');
  const [selectedAction, setSelectedAction] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sedeFilter, setSedeFilter] = useState<string>('current');

  // Detail Modal State
  const [selectedLog, setSelectedLog] = useState<ExtendedAuditLog | null>(null);

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    // Load logs from storage / database
    const fetched = getAuditLogsFromStorage();
    setLogs(fetched);
    setIsLoading(false);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Filter options lists
  const uniqueUsers = useMemo(() => {
    const map = new Map<string, string>();
    logs.forEach((l) => {
      if (l.user_email) map.set(l.user_email, l.user_name || l.user_email);
    });
    return Array.from(map.entries()).map(([email, name]) => ({ email, name }));
  }, [logs]);

  const uniqueModules = useMemo(() => {
    const set = new Set<string>();
    logs.forEach((l) => {
      if (l.module) set.add(l.module);
    });
    return Array.from(set);
  }, [logs]);

  const uniqueActions = useMemo(() => {
    const map = new Map<string, string>();
    logs.forEach((l) => {
      if (l.action_label) map.set(l.action_label, l.action_label);
    });
    return Array.from(map.keys());
  }, [logs]);

  // Filtered logs computation
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      // Sede isolation filter
      if (sedeFilter === 'current' && activeSedeName) {
        // Match active sede or general/all
        const isMatchSede =
          !log.active_sede_name ||
          log.active_sede_name.toLowerCase().includes(activeSedeName.toLowerCase()) ||
          log.active_sede_name.includes('Todas') ||
          log.active_sede_name.includes('General');
        if (!isMatchSede) return false;
      }

      // Search term filter (user name, user email, action_label, description)
      if (searchTerm.trim() !== '') {
        const term = searchTerm.toLowerCase();
        const matchesName = log.user_name?.toLowerCase().includes(term);
        const matchesEmail = log.user_email?.toLowerCase().includes(term);
        const matchesAction = log.action_label?.toLowerCase().includes(term);
        const matchesDesc = log.description?.toLowerCase().includes(term);
        const matchesCode = log.action_code?.toLowerCase().includes(term);
        if (!matchesName && !matchesEmail && !matchesAction && !matchesDesc && !matchesCode) {
          return false;
        }
      }

      // Date From Filter
      if (dateFrom) {
        const logDateStr = log.created_at.split(' ')[0]; // YYYY-MM-DD
        if (logDateStr < dateFrom) return false;
      }

      // Date To Filter
      if (dateTo) {
        const logDateStr = log.created_at.split(' ')[0];
        if (logDateStr > dateTo) return false;
      }

      // User Filter
      if (selectedUser !== 'all' && log.user_email !== selectedUser) {
        return false;
      }

      // Module Filter
      if (selectedModule !== 'all' && log.module !== selectedModule) {
        return false;
      }

      // Action Filter
      if (selectedAction !== 'all' && log.action_label !== selectedAction) {
        return false;
      }

      // Status Filter
      if (selectedStatus !== 'all') {
        const statusClean = log.status.toLowerCase();
        const filterClean = selectedStatus.toLowerCase();
        if (statusClean !== filterClean) return false;
      }

      return true;
    });
  }, [
    logs,
    activeSedeName,
    sedeFilter,
    searchTerm,
    dateFrom,
    dateTo,
    selectedUser,
    selectedModule,
    selectedAction,
    selectedStatus,
  ]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setDateFrom('');
    setDateTo('');
    setSelectedUser('all');
    setSelectedModule('all');
    setSelectedAction('all');
    setSelectedStatus('all');
    setSedeFilter('current');
    showToast('Filtros restablecidos correctamente.');
  };

  const handleExportCSV = () => {
    if (filteredLogs.length === 0) {
      showToast('No hay registros para exportar con los filtros seleccionados.');
      return;
    }

    const headers = [
      'ID Registro',
      'Fecha y Hora',
      'Usuario',
      'Correo',
      'Rol Activo',
      'Sede Activa',
      'Acción',
      'Módulo',
      'Origen',
      'Dirección IP',
      'Resultado',
      'Descripción',
      'Registro Afectado',
      'Generado por IA',
    ];

    const rows = filteredLogs.map((log) => [
      `"${log.id}"`,
      `"${log.created_at}"`,
      `"${log.user_name || ''}"`,
      `"${log.user_email || ''}"`,
      `"${log.user_role || ''}"`,
      `"${log.active_sede_name || ''}"`,
      `"${log.action_label || ''}"`,
      `"${log.module || ''}"`,
      `"${log.origin || ''}"`,
      `"${log.ip_address || ''}"`,
      `"${log.status || ''}"`,
      `"${(log.description || '').replace(/"/g, '""')}"`,
      `"${(log.affected_record || '').replace(/"/g, '""')}"`,
      `"${log.is_siao_assistant ? 'Sí' : 'No'}"`,
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const cleanSede = (activeSedeName || 'SIAO').replace(/\s+/g, '_');
    link.setAttribute('download', `Auditoria_SIAO_${cleanSede}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast(`Exportación completada (${filteredLogs.length} registros en formato CSV).`);
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === 'exitoso') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
          Exitoso
        </span>
      );
    }
    if (s === 'fallido') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md bg-rose-50 text-rose-700 border border-rose-200">
          <XCircle className="w-3 h-3 text-rose-600" />
          Fallido
        </span>
      );
    }
    if (s === 'advertencia') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md bg-amber-50 text-amber-700 border border-amber-200">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          Advertencia
        </span>
      );
    }
    if (s === 'denegado') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md bg-purple-50 text-purple-700 border border-purple-200">
          <Lock className="w-3 h-3 text-purple-600" />
          Denegado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-md bg-slate-100 text-slate-700 border border-slate-200">
        {status}
      </span>
    );
  };

  const getOriginIcon = (origin: string) => {
    switch (origin) {
      case 'Aplicación web':
        return <Laptop className="w-3.5 h-3.5 text-blue-600" />;
      case 'Servicio interno':
        return <Server className="w-3.5 h-3.5 text-slate-600" />;
      case 'Integración':
        return <Cable className="w-3.5 h-3.5 text-indigo-600" />;
      case 'Asistente SIAO':
        return <Bot className="w-3.5 h-3.5 text-purple-600" />;
      case 'API autorizada':
        return <KeyRound className="w-3.5 h-3.5 text-teal-600" />;
      default:
        return <Laptop className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#0E1B3A] text-white text-xs px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-[#1D395D] animate-fade-in">
          <Info className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button
            onClick={() => setToastMessage(null)}
            className="ml-2 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="bg-white p-6 rounded-2xl border border-[#D9E1EC] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-md bg-[#EEF2F7] text-[#1D395D] border border-[#D9E1EC]">
              Módulo: Auditoría
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-[#5D6B82] font-medium flex items-center gap-1">
              <History className="w-3.5 h-3.5 text-[#1D395D]" />
              Sede activa autorizada: <strong className="text-[#0E1B3A]">{activeSedeName}</strong>
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#0E1B3A] tracking-tight">
            Auditoría y trazabilidad
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Consulta el historial de accesos, cambios y acciones realizadas dentro de SIAO.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#1D395D] hover:bg-[#0E1B3A] text-white text-xs font-bold rounded-xl shadow-sm transition-all active:scale-[0.98]"
          >
            <Download className="w-4 h-4" />
            Exportar registros
          </button>
        </div>
      </div>

      {/* FILTERS PANEL */}
      <div className="bg-white p-5 rounded-2xl border border-[#D9E1EC] shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#EEF2F7]">
          <h3 className="text-xs font-bold text-[#0E1B3A] uppercase tracking-wider flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#1D395D]" />
            Filtros de consulta y trazabilidad
          </h3>
          <span className="text-xs text-slate-500 font-medium">
            Mostrando <strong className="text-[#0E1B3A]">{filteredLogs.length}</strong> de {logs.length} eventos
          </span>
        </div>

        {/* Row 1: Search & Date Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Buscador general */}
          <div className="relative">
            <label className="block text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider mb-1">
              Búsqueda por usuario, correo o acción
            </label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Ej. Carlos Mendoza, Inicio de sesión, MBA..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#D9E1EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D395D]/20 focus:border-[#1D395D]"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Fecha desde */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider mb-1">
              Fecha desde
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#D9E1EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D395D]/20 focus:border-[#1D395D]"
              />
            </div>
          </div>

          {/* Fecha hasta */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider mb-1">
              Fecha hasta
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#D9E1EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D395D]/20 focus:border-[#1D395D]"
              />
            </div>
          </div>
        </div>

        {/* Row 2: Select Dropdowns & Clear Button */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-1">
          {/* Usuario dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider mb-1">
              Usuario
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#D9E1EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D395D]/20 focus:border-[#1D395D] bg-white text-[#0E1B3A]"
            >
              <option value="all">Todos los usuarios</option>
              {uniqueUsers.map((u) => (
                <option key={u.email} value={u.email}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>

          {/* Módulo dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider mb-1">
              Módulo
            </label>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#D9E1EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D395D]/20 focus:border-[#1D395D] bg-white text-[#0E1B3A]"
            >
              <option value="all">Todos los módulos</option>
              {uniqueModules.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Tipo de acción dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider mb-1">
              Tipo de acción
            </label>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#D9E1EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D395D]/20 focus:border-[#1D395D] bg-white text-[#0E1B3A]"
            >
              <option value="all">Todas las acciones</option>
              {uniqueActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </div>

          {/* Resultado dropdown */}
          <div>
            <label className="block text-[11px] font-bold text-[#5D6B82] uppercase tracking-wider mb-1">
              Resultado
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-[#D9E1EC] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1D395D]/20 focus:border-[#1D395D] bg-white text-[#0E1B3A]"
            >
              <option value="all">Todos los resultados</option>
              <option value="exitoso">Exitoso</option>
              <option value="fallido">Fallido</option>
              <option value="advertencia">Advertencia</option>
              <option value="denegado">Denegado</option>
            </select>
          </div>

          {/* Botón Limpiar Filtros */}
          <div className="flex items-end">
            <button
              onClick={handleClearFilters}
              className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-[#EEF2F7] hover:bg-[#D9E1EC] text-[#1D395D] text-xs font-bold rounded-xl transition-colors border border-[#D9E1EC]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      {/* TABLE SECTION */}
      <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-[#EEF2F7] text-[#0E1B3A] font-bold uppercase tracking-wider border-b border-[#D9E1EC]">
              <tr>
                <th className="py-3 px-4 w-44">Fecha y hora</th>
                <th className="py-3 px-4 w-52">Usuario</th>
                <th className="py-3 px-4">Acción</th>
                <th className="py-3 px-4 w-40">Módulo</th>
                <th className="py-3 px-4 w-48">Origen</th>
                <th className="py-3 px-4 w-32">Resultado</th>
                <th className="py-3 px-4 w-28 text-center">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2F7]">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-6 h-6 border-2 border-[#1D395D] border-t-transparent rounded-full animate-spin"></div>
                      <span>Cargando registros de auditoría...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <History className="w-8 h-8 text-slate-300" />
                      <p className="font-bold text-slate-700 text-sm">No se encontraron eventos de auditoría</p>
                      <p className="text-xs text-slate-400 max-w-md">
                        Intenta ajustar o limpiar los filtros de búsqueda para consultar eventos previos registrados en SIAO.
                      </p>
                      <button
                        onClick={handleClearFilters}
                        className="mt-2 px-3 py-1.5 bg-[#EEF2F7] hover:bg-[#D9E1EC] text-[#1D395D] text-xs font-bold rounded-lg border border-[#D9E1EC]"
                      >
                        Restablecer filtros
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-[#F8FAFC] transition-colors group text-[#0E1B3A]"
                  >
                    {/* Fecha y Hora */}
                    <td className="py-3.5 px-4 font-mono text-[11px] text-[#5D6B82] whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{log.created_at}</span>
                      </div>
                    </td>

                    {/* Usuario */}
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#0E1B3A] line-clamp-1">{log.user_name || log.user_email}</div>
                      <div className="text-[10px] text-[#5D6B82] font-mono truncate max-w-[180px]">
                        {log.user_email}
                      </div>
                    </td>

                    {/* Acción */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#1D395D] flex items-center gap-1.5">
                        {log.is_siao_assistant && (
                          <span title="Generado por Asistente SIAO">
                            <Sparkles className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                          </span>
                        )}
                        <span>{log.action_label}</span>
                      </div>
                      {log.affected_record && (
                        <div className="text-[10px] text-slate-400 font-mono truncate max-w-[220px]">
                          {log.affected_record}
                        </div>
                      )}
                    </td>

                    {/* Módulo */}
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2 py-0.5 text-[11px] font-medium text-[#1D395D] bg-[#EEF2F7] rounded-md border border-[#D9E1EC]">
                        {log.module}
                      </span>
                    </td>

                    {/* Origen */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        {getOriginIcon(log.origin)}
                        <span>{log.origin}</span>
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 pl-5">
                        {log.ip_truncated || log.ip_address}
                      </div>
                    </td>

                    {/* Resultado */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {getStatusBadge(log.status)}
                    </td>

                    {/* Acción Ver detalle */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-[#1D395D] hover:text-[#0E1B3A] bg-[#EEF2F7] hover:bg-[#D9E1EC] rounded-lg transition-colors border border-[#D9E1EC]"
                      >
                        <Eye className="w-3 h-3" />
                        Ver detalle
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="bg-[#F8FAFC] px-5 py-3 border-t border-[#D9E1EC] flex items-center justify-between text-xs text-[#5D6B82]">
          <span className="font-medium">
            Registros protegidos contra modificaciones de acuerdo a la política de inmutabilidad de SIAO.
          </span>
          <span className="font-mono text-[11px]">
            Sede: {activeSedeName}
          </span>
        </div>
      </div>

      {/* VER DETALLE MODAL (READ-ONLY) */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-[#0E1B3A]/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl border border-[#D9E1EC] shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto space-y-6 p-6">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-[#EEF2F7]">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-[#EEF2F7] text-[#1D395D]">
                    ID: {selectedLog.id}
                  </span>
                  {getStatusBadge(selectedLog.status)}
                </div>
                <h3 className="text-lg font-bold text-[#0E1B3A]">
                  Detalle del Evento de Auditoría
                </h3>
                <p className="text-xs text-slate-500">
                  Registro de solo lectura conservado en el historial inmutable de trazabilidad.
                </p>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grid Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Fecha y Hora */}
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                  Fecha y Hora
                </span>
                <span className="font-mono text-[#0E1B3A] font-semibold">
                  {selectedLog.created_at}
                </span>
              </div>

              {/* Módulo */}
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                  Módulo de Origen
                </span>
                <span className="font-semibold text-[#1D395D]">
                  {selectedLog.module}
                </span>
              </div>

              {/* Usuario */}
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                  Usuario Responsable
                </span>
                <span className="font-bold text-[#0E1B3A] block">
                  {selectedLog.user_name}
                </span>
                <span className="font-mono text-[11px] text-[#5D6B82]">
                  {selectedLog.user_email}
                </span>
              </div>

              {/* Rol Activo */}
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                  Rol Activo en Sesión
                </span>
                <span className="font-medium text-[#0E1B3A]">
                  {selectedLog.user_role || 'No especificado'}
                </span>
              </div>

              {/* Institución / Sede */}
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                  Institución / Sede
                </span>
                <span className="font-medium text-[#0E1B3A]">
                  {selectedLog.active_sede_name || activeSedeName}
                </span>
              </div>

              {/* Acción Realizada */}
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                  Acción Ejecutada
                </span>
                <span className="font-bold text-[#1D395D]">
                  {selectedLog.action_label}
                </span>
                <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                  Código técnico: {selectedLog.action_code}
                </span>
              </div>

              {/* Origen */}
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                  Origen de la Acción
                </span>
                <div className="flex items-center gap-1.5 font-medium text-[#0E1B3A]">
                  {getOriginIcon(selectedLog.origin)}
                  <span>{selectedLog.origin}</span>
                </div>
              </div>

              {/* IP Completa */}
              <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                  Dirección IP Completa
                </span>
                <span className="font-mono text-[#0E1B3A] font-bold">
                  {selectedLog.ip_address}
                </span>
              </div>
            </div>

            {/* Descripción Completa */}
            <div className="p-4 bg-[#F8FAFC] rounded-xl border border-[#EEF2F7]">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#5D6B82] mb-1">
                Descripción Detallada
              </span>
              <p className="text-xs text-[#0E1B3A] leading-relaxed">
                {selectedLog.description}
              </p>
            </div>

            {/* Registro afectado / Valores previo y nuevo (if available) */}
            {(selectedLog.affected_record || selectedLog.previous_value || selectedLog.new_value) && (
              <div className="p-4 bg-[#EEF2F7]/60 rounded-xl border border-[#D9E1EC] space-y-2 text-xs">
                {selectedLog.affected_record && (
                  <div>
                    <span className="font-bold text-[#1D395D]">Registro Afectado: </span>
                    <span className="font-mono text-[#0E1B3A]">{selectedLog.affected_record}</span>
                  </div>
                )}

                {selectedLog.previous_value && (
                  <div>
                    <span className="font-bold text-rose-800">Valor Anterior: </span>
                    <span className="font-mono text-rose-900 bg-rose-50 px-1.5 py-0.5 rounded">
                      {selectedLog.previous_value}
                    </span>
                  </div>
                )}

                {selectedLog.new_value && (
                  <div>
                    <span className="font-bold text-emerald-800">Valor Nuevo: </span>
                    <span className="font-mono text-emerald-900 bg-emerald-50 px-1.5 py-0.5 rounded">
                      {selectedLog.new_value}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Generado por Asistente SIAO */}
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-xl border border-purple-200 text-xs">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span className="font-bold text-purple-950">Acción generada desde Asistente SIAO:</span>
              </div>
              <span
                className={`font-bold px-2.5 py-0.5 rounded-md ${
                  selectedLog.is_siao_assistant
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {selectedLog.is_siao_assistant ? 'Sí' : 'No'}
              </span>
            </div>

            {/* Inmutabilidad Banner Footer */}
            <div className="pt-2 border-t border-[#EEF2F7] flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1 font-medium text-slate-600">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Registro Inmutable • Solo Lectura
              </span>
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-[#0E1B3A] hover:bg-[#1D395D] text-white font-bold rounded-xl transition-colors"
              >
                Cerrar detalle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
