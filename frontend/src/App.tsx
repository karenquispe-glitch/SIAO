import { Navigate, Route, Routes } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import LoginPage from './core/auth/LoginPage';
import { PermissionGuard, ProtectedRoute, RoleGuard } from './core/auth/ProtectedRoute';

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
          <Route element={<PermissionGuard permission="seguimientos.ver"/>}><Route path="/seguimientos" element={<Seguimientos />} /></Route>
        </Route>

        <Route element={<RoleGuard allowed={['ADMIN']} />}>
          <Route element={<PermissionGuard permission="admin.inicio.ver"/>}><Route path="/admin/inicio" element={<AdminInicio />} /></Route>
          <Route element={<PermissionGuard permission="usuarios.ver"/>}><Route path="/admin/usuarios" element={<AdminUsuariosAccesos />} /></Route>
          <Route element={<PermissionGuard permission="roles.ver"/>}><Route path="/admin/roles" element={<AdminRoles />} /></Route>
          <Route element={<PermissionGuard permission="programas.ver"/>}><Route path="/admin/programas-requisitos" element={<AdminProgramasRequisitos />} /></Route>
          <Route element={<PermissionGuard permission="credenciales.ver"/>}><Route path="/admin/credenciales" element={<AdminSolicitudesCredenciales />} /></Route>
          <Route element={<PermissionGuard permission="reglas.ver"/>}><Route path="/admin/reglas" element={<AdminReglasAutomaticas />} /></Route>
          <Route element={<PermissionGuard permission="base_conocimiento.ver"/>}><Route path="/admin/base-conocimiento" element={<AdminBaseConocimiento />} /></Route>
          <Route element={<PermissionGuard permission="integraciones.ver"/>}><Route path="/admin/integraciones" element={<AdminIntegraciones />} /></Route>
          <Route element={<PermissionGuard permission="auditoria.ver"/>}><Route path="/admin/auditoria" element={<AdminAuditoria />} /></Route>
          <Route element={<PermissionGuard permission="configuracion.ver"/>}><Route path="/admin/configuracion" element={<AdminConfiguracion />} /></Route>
        </Route>

        <Route element={<RoleGuard allowed={['MARKETING']} />}>
          <Route element={<PermissionGuard permission="marketing.inicio.ver"/>}><Route path="/marketing/inicio" element={<MarketingInicio />} /></Route>
          <Route element={<PermissionGuard permission="marketing.inscripciones.ver"/>}><Route path="/marketing/inscripciones" element={<MarketingMisInscripciones />} /></Route>
          <Route element={<PermissionGuard permission="marketing.inscripciones.registrar"/>}><Route path="/marketing/registrar-inscripcion" element={<MarketingRegistrarInscripcion />} /></Route>
          <Route element={<PermissionGuard permission="marketing.documentos.ver"/>}><Route path="/marketing/documentacion" element={<MarketingDocumentacion />} /></Route>
          <Route element={<PermissionGuard permission="marketing.resultados.ver"/>}><Route path="/marketing/resultados-admisiones" element={<MarketingResultadosAdmisiones />} /><Route path="/marketing/resultados" element={<MarketingMisResultados />} /></Route>
        </Route>

        <Route element={<RoleGuard allowed={['ADMISIONES']} />}>
          <Route element={<PermissionGuard permission="admisiones.inicio.ver"/>}><Route path="/admisiones/inicio" element={<AdmisionesInicio />} /></Route>
          <Route element={<PermissionGuard permission="admisiones.revision.ver"/>}><Route path="/admisiones/revision" element={<AdmisionesRevisionInscripciones />} /></Route>
          <Route element={<PermissionGuard permission="admisiones.expediente.ver"/>}><Route path="/admisiones/expediente" element={<AdmisionesExpediente360 />} /></Route>
          <Route element={<PermissionGuard permission="admisiones.documentos.ver"/>}><Route path="/admisiones/documentos" element={<AdmisionesDocumentos />} /></Route>
          <Route element={<PermissionGuard permission="admisiones.alertas.ver"/>}><Route path="/admisiones/alertas" element={<AdmisionesAlertas />} /></Route>
        </Route>

        <Route element={<RoleGuard allowed={['GERENCIA']} />}>
          <Route element={<PermissionGuard permission="gerencia.inicio.ver"/>}><Route path="/gerencia/inicio" element={<GerenciaInicioEjecutivo />} /></Route>
          <Route element={<PermissionGuard permission="gerencia.indicadores.ver"/>}><Route path="/gerencia/indicadores" element={<GerenciaIndicadores />} /></Route>
          <Route element={<PermissionGuard permission="gerencia.cuellos.ver"/>}><Route path="/gerencia/cuellos-botella" element={<GerenciaCuellosBotella />} /></Route>
          <Route element={<PermissionGuard permission="gerencia.alertas.ver"/>}><Route path="/gerencia/alertas" element={<GerenciaAlertasEstrategicas />} /></Route>
          <Route element={<PermissionGuard permission="gerencia.riesgos.ver"/>}><Route path="/gerencia/riesgos" element={<GerenciaRiesgos />} /></Route>
        </Route>

        <Route element={<RoleGuard allowed={['COORDINACION']} />}>
          <Route element={<PermissionGuard permission="coordinacion.inicio.ver"/>}><Route path="/coordinacion/inicio" element={<CoordinacionInicioAcademico />} /></Route>
          <Route element={<PermissionGuard permission="coordinacion.programas.ver"/>}><Route path="/coordinacion/programas-modulos" element={<CoordinacionProgramasModulos />} /></Route>
          <Route element={<PermissionGuard permission="coordinacion.radar.ver"/>}><Route path="/coordinacion/radar" element={<CoordinacionRadarProgramas />} /></Route>
          <Route element={<PermissionGuard permission="coordinacion.control.ver"/>}><Route path="/coordinacion/control" element={<CoordinacionControlAcademico />} /></Route>
          <Route element={<PermissionGuard permission="coordinacion.incidencias.ver"/>}><Route path="/coordinacion/incidencias" element={<CoordinacionIncidencias />} /></Route>
          <Route element={<PermissionGuard permission="coordinacion.alertas.ver"/>}><Route path="/coordinacion/alertas" element={<CoordinacionAlertas />} /></Route>
        </Route>

        <Route element={<RoleGuard allowed={['CONTABILIDAD']} />}>
          <Route element={<PermissionGuard permission="contabilidad.inicio.ver"/>}><Route path="/contabilidad/inicio" element={<ContabilidadInicioFinanciero />} /></Route>
          <Route element={<PermissionGuard permission="contabilidad.estado.ver"/>}><Route path="/contabilidad/estado" element={<ContabilidadEstadoFinanciero />} /></Route>
          <Route element={<PermissionGuard permission="contabilidad.alertas.ver"/>}><Route path="/contabilidad/alertas" element={<ContabilidadAlertasFinancieras />} /></Route>
          <Route element={<PermissionGuard permission="contabilidad.casos.ver"/>}><Route path="/contabilidad/casos" element={<ContabilidadCasosPorRevisar />} /></Route>
          <Route element={<PermissionGuard permission="contabilidad.riesgo.ver"/>}><Route path="/contabilidad/riesgo" element={<ContabilidadRiesgoFinanciero />} /></Route>
        </Route>

        <Route element={<RoleGuard allowed={['SISTEMAS']} />}>
          <Route element={<PermissionGuard permission="sistemas.inicio.ver"/>}><Route path="/sistemas/inicio" element={<SistemasInicio />} /></Route>
          <Route element={<PermissionGuard permission="sistemas.credenciales.ver"/>}><Route path="/sistemas/credenciales" element={<SistemasCredenciales />} /></Route>
        </Route>

        <Route element={<RoleGuard allowed={['ESTUDIANTE']} />}>
          <Route element={<PermissionGuard permission="portal.inicio.ver"/>}><Route path="/portal/inicio" element={<EstudianteInicio />} /></Route>
          <Route element={<PermissionGuard permission="portal.inscripcion.ver"/>}><Route path="/portal/inscripcion" element={<EstudianteMiInscripcion />} /></Route>
          <Route element={<PermissionGuard permission="portal.documentos.ver"/>}><Route path="/portal/documentos" element={<EstudianteMisDocumentos />} /></Route>
          <Route element={<PermissionGuard permission="portal.accesos.ver"/>}><Route path="/portal/accesos" element={<EstudianteMisAccesos />} /></Route>
          <Route element={<PermissionGuard permission="portal.avisos.ver"/>}><Route path="/portal/avisos" element={<EstudianteAvisos />} /></Route>
        </Route>
      </Route>
    </Route>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="*" element={<Navigate to="/login" replace />} />
  </Routes>;
}
