import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { useSession } from '../../../core/session/SessionContext';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { getMisInscripciones } from '../services/marketing.service';
import { enviarARevision, getDocumentos, subirDocumento } from '../services/documentos.service';
import type { DocumentoDetalle, InscripcionResumen, OrigenRegistro } from '../../../shared/types/database';
import '../marketing.css';

export default function Documentacion() {
  const { can } = useSession();
  const [params, setParams] = useSearchParams();
  const origen = (params.get('origen') as OrigenRegistro | null);
  const id = Number(params.get('id') || 0);

  const [inscripciones, setInscripciones] = useState<InscripcionResumen[]>([]);
  const [docs, setDocs] = useState<DocumentoDetalle[]>([]);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [subiendo, setSubiendo] = useState<number | null>(null);
  const [enviando, setEnviando] = useState(false);

  const seleccion = useMemo(
    () => inscripciones.find((i) => (i.origen ?? 'EXTERNA') === origen && i.id_inscripcion === id),
    [inscripciones, origen, id],
  );

  const cargarDocumentos = () => {
    if (!origen || !id) return;
    setError('');
    getDocumentos(origen, id)
      .then(setDocs)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    getMisInscripciones().then(setInscripciones).catch((e) => setError(e.message));
  }, []);

  useEffect(cargarDocumentos, [origen, id]);

  const seleccionar = (item: InscripcionResumen) => {
    setParams({ origen: item.origen ?? 'EXTERNA', id: String(item.id_inscripcion) });
  };

  const cargarArchivo = async (doc: DocumentoDetalle, event: ChangeEvent<HTMLInputElement>) => {
    const archivo = event.target.files?.[0];
    if (!archivo || !origen || !id) return;

    try {
      setSubiendo(doc.id_requisito_programa);
      setError('');
      const actualizados = await subirDocumento(origen, id, doc.id_requisito_programa, archivo);
      setDocs(actualizados);
      setMsg('Documento cargado correctamente.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar el archivo.');
    } finally {
      setSubiendo(null);
      event.target.value = '';
    }
  };

  const enviar = async () => {
    if (!origen || !id) return;
    try {
      setEnviando(true);
      setError('');
      const r = await enviarARevision(origen, id);
      setMsg(r.message);
      await cargarDocumentos();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo enviar a revisión.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Documentación de Inscripciones"
        subtitle="Carga requisitos, corrige observaciones y envía el expediente a Admisiones."
      />

      {error && <div className="mk-error">{error}</div>}
      {msg && <div className="mk-success">{msg}</div>}

      {!origen || !id ? (
        <div className="mk-doc-layout">
          <div className="card">
            <h3>Selecciona una inscripción</h3>
            <p className="mk-muted">Ya no necesitas escribir un ID manualmente.</p>
            <div className="mk-inscription-list">
              {inscripciones.map((i) => (
                <button key={`${i.origen}-${i.id_inscripcion}`} onClick={() => seleccionar(i)}>
                  <strong>{i.estudiante}</strong>
                  <span>{i.programa}</span>
                  <small>{i.procedencia ?? '-'} · {i.canal ?? '-'}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="mk-doc-summary card">
            <div>
              <small>Inscripción seleccionada</small>
              <h3>{seleccion?.estudiante ?? `Registro ${id}`}</h3>
              <p>{seleccion?.programa}</p>
              <small>{seleccion?.procedencia} · {seleccion?.canal}</small>
            </div>
            <div className="mk-actions-inline">
              <button className="btn" onClick={() => setParams({})}>Cambiar inscripción</button>
              <Link className="btn" to="/marketing/inscripciones">Volver a Mis Inscripciones</Link>
              {can('marketing.documentos.enviar_revision') && <button className="btn btn-primary" onClick={enviar} disabled={enviando || docs.length === 0}>
                {enviando ? 'Enviando...' : 'Enviar a Admisiones'}
              </button>}
            </div>
          </div>

          <div className="table-wrap">
            <table className="table mk-table">
              <thead>
                <tr>
                  <th>Requisito</th>
                  <th>Obligatorio</th>
                  <th>Estado</th>
                  <th>Versión</th>
                  <th>Archivo</th>
                  <th>Observación</th>
                  <th>Acción</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((d) => (
                  <tr key={d.id_requisito_programa}>
                    <td>
                      <strong>{d.requisito}</strong>
                      {d.instrucciones && <small className="mk-sub">{d.instrucciones}</small>}
                    </td>
                    <td>{d.obligatorio ? 'Sí' : 'No'}</td>
                    <td><StatusBadge value={d.estado || 'FALTANTE'} /></td>
                    <td>{d.numero_version ?? '-'}</td>
                    <td>{d.nombre_archivo ?? '-'}</td>
                    <td>{d.observacion ?? '-'}</td>
                    <td>
                      {can('marketing.documentos.subir') && d.requiere_archivo !== false && (
                        <label className="btn mk-upload-btn">
                          {subiendo === d.id_requisito_programa
                            ? 'Subiendo...'
                            : d.estado === 'OBSERVADO'
                              ? 'Subir nueva versión'
                              : d.nombre_archivo
                                ? 'Reemplazar'
                                : 'Subir documento'}
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            hidden
                            disabled={subiendo !== null}
                            onChange={(e) => cargarArchivo(d, e)}
                          />
                        </label>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
