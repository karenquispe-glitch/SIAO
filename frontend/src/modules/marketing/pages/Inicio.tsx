import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { Loading } from '../../../shared/components/Loading';
import { ErrorMessage } from '../../../shared/components/ErrorMessage';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { getMisInscripciones } from '../services/marketing.service';
import type { InscripcionResumen, OrigenRegistro } from '../../../shared/types/database';
import '../marketing.css';

function upper(value?: string | null) {
  return (value ?? '').trim().toUpperCase();
}

export default function InicioMarketing() {
  const [inscripciones, setInscripciones] = useState<InscripcionResumen[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getMisInscripciones()
      .then(setInscripciones)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const resumen = useMemo(() => {
    const completas = inscripciones.filter((i) => upper(i.estado_operativo) === 'COMPLETA').length;
    const observadas = inscripciones.filter((i) => upper(i.estado_operativo) === 'OBSERVADA').length;
    const enRevision = inscripciones.filter((i) => upper(i.estado_operativo) === 'EN_REVISION').length;
    const documentacion = inscripciones.filter((i) => upper(i.estado_operativo) === 'DOCUMENTACION').length;
    const accesosPendientes = inscripciones.filter((i) => upper(i.estado_credenciales) === 'PENDIENTE').length;
    const accesosEnviados = inscripciones.filter((i) => upper(i.estado_credenciales) === 'ENVIADO').length;

    return {
      total: inscripciones.length,
      completas,
      observadas,
      enRevision,
      documentacion,
      accesosPendientes,
      accesosEnviados,
    };
  }, [inscripciones]);

  const pendientes = useMemo(() => {
    return inscripciones
      .map((i) => {
        const estado = upper(i.estado_operativo);
        const credenciales = upper(i.estado_credenciales);

        let prioridad = 99;
        let accion = '';
        let detalle = '';

        if (estado === 'OBSERVADA') {
          prioridad = 1;
          accion = 'Corregir documentación';
          detalle = 'Admisiones observó documentación. Revisa el motivo y carga una nueva versión.';
        } else if (estado === 'DOCUMENTACION') {
          prioridad = 2;
          accion = 'Completar documentación';
          detalle = 'El expediente todavía tiene requisitos por completar.';
        } else if (estado === 'EN_REVISION') {
          prioridad = 3;
          accion = 'En revisión';
          detalle = 'El expediente fue enviado a Admisiones y está esperando revisión.';
        } else if (credenciales === 'PENDIENTE') {
          prioridad = 4;
          accion = 'Accesos pendientes';
          detalle = 'La solicitud de accesos ya fue enviada y está pendiente de atención.';
        }

        return { ...i, prioridadOrden: prioridad, accion, detalle };
      })
      .filter((i) => i.prioridadOrden < 99)
      .sort((a, b) => a.prioridadOrden - b.prioridadOrden || a.estudiante.localeCompare(b.estudiante))
      .slice(0, 8);
  }, [inscripciones]);

  if (loading) return <Loading />;

  return (
    <>
      <PageHeader
        title="Inicio"
        subtitle="Resumen de tus inscripciones, documentación pendiente y solicitudes de acceso."
      />

      {error && <ErrorMessage message={error} />}

      <section className="mk-home-grid">
        <Link className="mk-kpi-card" to="/marketing/inscripciones">
          <span>Inscripciones gestionadas</span>
          <strong>{resumen.total}</strong>
          <small>Registros asociados a tu usuario</small>
        </Link>

        <Link className="mk-kpi-card mk-kpi-warning" to="/marketing/documentacion">
          <span>Por completar</span>
          <strong>{resumen.documentacion}</strong>
          <small>Expedientes en documentación</small>
        </Link>

        <Link className="mk-kpi-card mk-kpi-danger" to="/marketing/documentacion">
          <span>Observadas</span>
          <strong>{resumen.observadas}</strong>
          <small>Requieren corrección</small>
        </Link>

        <Link className="mk-kpi-card mk-kpi-info" to="/marketing/resultados-admisiones">
          <span>En revisión</span>
          <strong>{resumen.enRevision}</strong>
          <small>Esperando respuesta de Admisiones</small>
        </Link>

        <Link className="mk-kpi-card mk-kpi-success" to="/marketing/resultados-admisiones">
          <span>Expedientes completos</span>
          <strong>{resumen.completas}</strong>
          <small>Documentación validada</small>
        </Link>

        <Link className="mk-kpi-card mk-kpi-accent" to="/marketing/inscripciones">
          <span>Accesos pendientes</span>
          <strong>{resumen.accesosPendientes}</strong>
          <small>{resumen.accesosEnviados} accesos ya enviados</small>
        </Link>
      </section>

      <section className="mk-home-section">
        <div className="mk-home-section-head">
          <div>
            <h2>Qué debo atender</h2>
            <p>Casos priorizados según el estado actual del expediente.</p>
          </div>
          <Link className="btn btn-primary" to="/marketing/registrar-inscripcion">
            + Registrar inscripción
          </Link>
        </div>

        {pendientes.length === 0 ? (
          <div className="mk-empty-state">
            <strong>No tienes casos pendientes.</strong>
            <span>Las nuevas observaciones o expedientes por completar aparecerán aquí.</span>
          </div>
        ) : (
          <div className="mk-attention-list">
            {pendientes.map((i) => {
              const origen = (i.origen ?? 'EXTERNA') as OrigenRegistro;
              const href = `/marketing/documentacion?origen=${origen}&id=${i.id_inscripcion}`;

              return (
                <article className="mk-attention-item" key={`${origen}-${i.id_inscripcion}`}>
                  <div className="mk-attention-main">
                    <div>
                      <strong>{i.estudiante}</strong>
                      <span>{i.programa}</span>
                    </div>
                    <StatusBadge value={i.estado_operativo} />
                  </div>
                  <p>{i.detalle}</p>
                  <div className="mk-attention-meta">
                    <span>Canal: <b>{i.canal ?? '-'}</b></span>
                    <span>Procedencia: <b>{i.procedencia ?? '-'}</b></span>
                    <Link className="btn" to={href}>Ver expediente</Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
