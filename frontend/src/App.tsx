import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import LoginPage from './core/auth/LoginPage';
import { ProtectedRoute, RoleGuard } from './core/auth/ProtectedRoute';

import AdminInicio from './modules/admin/pages/Inicio';
import AdminUsuariosAccesos from './modules/admin/pages/UsuariosAccesos';
import AdminRoles from './modules/admin/pages/Roles';
import AdminProgramasRequisitos from './modules/admin/pages/ProgramasRequisitos';
import AdminSolicitudesCredenciales from './modules/admin/pages/SolicitudesCredenciales';
import AdminReglasAutomaticas from './modules/admin/pages/ReglasAutomaticas';
import AdminBaseConocimiento from './modules/admin/pages/BaseConocimiento';
import AdminIntegraciones from './modules/admin/pages/Integraciones';
import AdminAuditoria from './modules/admin/pages/Auditoria';
import AdminConfiguracion from './modules/admin/pages/Configuracion';

import MarketingInicio from './modules/marketing/pages/Inicio';
import MarketingMisInscripciones from './modules/marketing/pages/MisInscripciones';
import MarketingRegistrarInscripcion from './modules/marketing/pages/RegistrarInscripcion';
import MarketingDocumentacion from './modules/marketing/pages/Documentacion';
import MarketingResultadosAdmisiones from './modules/marketing/pages/ResultadosAdmisiones';
import MarketingMisResultados from './modules/marketing/pages/MisResultados';

import AdmisionesInicio from './modules/admisiones/pages/Inicio';
import AdmisionesRevisionInscripciones from './modules/admisiones/pages/RevisionInscripciones';
import AdmisionesExpediente360 from './modules/admisiones/pages/Expediente360';
import AdmisionesDocumentos from './modules/admisiones/pages/Documentos';
import AdmisionesAlertas from './modules/admisiones/pages/Alertas';

import GerenciaInicioEjecutivo from './modules/gerencia/pages/InicioEjecutivo';
import GerenciaIndicadores from './modules/gerencia/pages/Indicadores';
import GerenciaCuellosBotella from './modules/gerencia/pages/CuellosBotella';
import GerenciaAlertasEstrategicas from './modules/gerencia/pages/AlertasEstrategicas';
import GerenciaRiesgos from './modules/gerencia/pages/Riesgos';

import CoordinacionInicioAcademico from './modules/coordinacion/pages/InicioAcademico';
import CoordinacionProgramasModulos from './modules/coordinacion/pages/ProgramasModulos';
import CoordinacionRadarProgramas from './modules/coordinacion/pages/RadarProgramas';
import CoordinacionControlAcademico from './modules/coordinacion/pages/ControlAcademico';
import CoordinacionIncidencias from './modules/coordinacion/pages/Incidencias';
import CoordinacionAlertas from './modules/coordinacion/pages/Alertas';

import ContabilidadInicioFinanciero from './modules/contabilidad/pages/InicioFinanciero';
import ContabilidadEstadoFinanciero from './modules/contabilidad/pages/EstadoFinanciero';
import ContabilidadAlertasFinancieras from './modules/contabilidad/pages/AlertasFinancieras';
import ContabilidadCasosPorRevisar from './modules/contabilidad/pages/CasosPorRevisar';
import ContabilidadRiesgoFinanciero from './modules/contabilidad/pages/RiesgoFinanciero';

import SistemasInicio from './modules/sistemas/pages/Inicio';
import SistemasCredenciales from './modules/sistemas/pages/Credenciales';
import Seguimientos from './modules/seguimientos/pages/Seguimientos';

import EstudianteInicio from './modules/portal/pages/Inicio';
import EstudianteMiInscripcion from './modules/portal/pages/MiInscripcion';
import EstudianteMisDocumentos from './modules/portal/pages/MisDocumentos';
import EstudianteMisAccesos from './modules/portal/pages/MisAccesos';
import EstudianteAvisos from './modules/portal/pages/Avisos';

export default function App() {
  return <Routes>
    <Route path="/login" element={<LoginPage />} />

    <Route element={<ProtectedRoute />}>
      <Route element={<MainLayout />}>
        <Route element={<RoleGuard allowed={['ADMIN','MARKETING','ADMISIONES','GERENCIA','COORDINACION','CONTABILIDAD','SISTEMAS']} />}>
          <Route path="/seguimientos" element={<Seguimientos />} />
        </Route>

        <Route element={<RoleGuard allowed={['ADMIN']} />}>
          <Route path="/admin/inicio" element={<AdminInicio />} />
          <Route path="/admin/usuarios" element={<AdminUsuariosAccesos />} />
          <Route path="/admin/roles" element={<AdminRoles />} />
          <Route path="/admin/programas-requisitos" element={<AdminProgramasRequisitos />} />
          <Route path="/admin/credenciales" element={<AdminSolicitudesCredenciales />} />
          <Route path="/admin/reglas" element={<AdminReglasAutomaticas />} />
          <Route path="/admin/base-conocimiento" element={<AdminBaseConocimiento />} />
          <Route path="/admin/integraciones" element={<AdminIntegraciones />} />
          <Route path="/admin/auditoria" element={<AdminAuditoria />} />
          <Route path="/admin/configuracion" element={<AdminConfiguracion />} />
        </Route>

        <Route element={<RoleGuard allowed={['MARKETING']} />}>
          <Route path="/marketing/inicio" element={<MarketingInicio />} />
          <Route path="/marketing/inscripciones" element={<MarketingMisInscripciones />} />
          <Route path="/marketing/registrar-inscripcion" element={<MarketingRegistrarInscripcion />} />
          <Route path="/marketing/documentacion" element={<MarketingDocumentacion />} />
          <Route path="/marketing/resultados-admisiones" element={<MarketingResultadosAdmisiones />} />
          <Route path="/marketing/resultados" element={<MarketingMisResultados />} />
        </Route>

        <Route element={<RoleGuard allowed={['ADMISIONES']} />}>
          <Route path="/admisiones/inicio" element={<AdmisionesInicio />} />
          <Route path="/admisiones/revision" element={<AdmisionesRevisionInscripciones />} />
          <Route path="/admisiones/expediente" element={<AdmisionesExpediente360 />} />
          <Route path="/admisiones/documentos" element={<AdmisionesDocumentos />} />
          <Route path="/admisiones/alertas" element={<AdmisionesAlertas />} />
        </Route>

        <Route element={<RoleGuard allowed={['GERENCIA']} />}>
          <Route path="/gerencia/inicio" element={<GerenciaInicioEjecutivo />} />
          <Route path="/gerencia/indicadores" element={<GerenciaIndicadores />} />
          <Route path="/gerencia/cuellos-botella" element={<GerenciaCuellosBotella />} />
          <Route path="/gerencia/alertas" element={<GerenciaAlertasEstrategicas />} />
          <Route path="/gerencia/riesgos" element={<GerenciaRiesgos />} />
        </Route>

        <Route element={<RoleGuard allowed={['COORDINACION']} />}>
          <Route path="/coordinacion/inicio" element={<CoordinacionInicioAcademico />} />
          <Route path="/coordinacion/programas-modulos" element={<CoordinacionProgramasModulos />} />
          <Route path="/coordinacion/radar" element={<CoordinacionRadarProgramas />} />
          <Route path="/coordinacion/control" element={<CoordinacionControlAcademico />} />
          <Route path="/coordinacion/incidencias" element={<CoordinacionIncidencias />} />
          <Route path="/coordinacion/alertas" element={<CoordinacionAlertas />} />
        </Route>

        <Route element={<RoleGuard allowed={['CONTABILIDAD']} />}>
          <Route path="/contabilidad/inicio" element={<ContabilidadInicioFinanciero />} />
          <Route path="/contabilidad/estado" element={<ContabilidadEstadoFinanciero />} />
          <Route path="/contabilidad/alertas" element={<ContabilidadAlertasFinancieras />} />
          <Route path="/contabilidad/casos" element={<ContabilidadCasosPorRevisar />} />
          <Route path="/contabilidad/riesgo" element={<ContabilidadRiesgoFinanciero />} />
        </Route>

        <Route element={<RoleGuard allowed={['SISTEMAS']} />}>
          <Route path="/sistemas/inicio" element={<SistemasInicio />} />
          <Route path="/sistemas/credenciales" element={<SistemasCredenciales />} />
        </Route>

        <Route element={<RoleGuard allowed={['ESTUDIANTE']} />}>
          <Route path="/portal/inicio" element={<EstudianteInicio />} />
          <Route path="/portal/inscripcion" element={<EstudianteMiInscripcion />} />
          <Route path="/portal/documentos" element={<EstudianteMisDocumentos />} />
          <Route path="/portal/accesos" element={<EstudianteMisAccesos />} />
          <Route path="/portal/avisos" element={<EstudianteAvisos />} />
        </Route>
      </Route>
    </Route>

    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>;
}
