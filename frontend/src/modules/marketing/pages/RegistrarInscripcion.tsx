import { FormEvent, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { useAuth } from '../../../core/auth/AuthContext';
import {
  getCatalogosMarketing,
  registrarInscripcion,
  type CatalogosMarketing,
  type NuevaInscripcionMarketing,
} from '../services/marketing.service';
import '../marketing.css';

const hoy = new Date().toISOString().slice(0, 10);

const inicial: NuevaInscripcionMarketing = {
  nombres: '',
  apellidos: '',
  ci: '',
  correo: '',
  telefono: '',
  id_programa_externo: 0,
  fecha_registro: hoy,
  procedencia: '',
  canal: '',
  observacion_inicial: '',
};

export default function RegistrarInscripcion() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [catalogos, setCatalogos] = useState<CatalogosMarketing | null>(null);
  const [form, setForm] = useState<NuevaInscripcionMarketing>(inicial);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getCatalogosMarketing()
      .then((data) => {
        setCatalogos(data);
        setForm((prev) => ({
          ...prev,
          id_programa_externo: data.programas[0]?.id_programa ?? 0,
          procedencia: data.procedencias[0] ?? '',
          canal: data.canales[0] ?? '',
        }));
      })
      .catch((e) => setError(e.message));
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setGuardando(true);
    setError('');

    try {
      const result = await registrarInscripcion(form);
      navigate(`/marketing/documentacion?origen=PROVISIONAL&id=${result.registro.id_registro}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo registrar la inscripción.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Registrar inscripción"
        subtitle="Registra casos que llegan directamente a la sede. SIAO valida duplicados antes de guardarlos."
      />

      <form className="mk-form-card" onSubmit={submit}>
        <div className="mk-form-note">
          <strong>Responsable:</strong> {user?.nombre ?? 'Usuario Marketing'} · La procedencia y el canal quedan registrados para análisis posterior.
        </div>

        {error && <div className="mk-error">{error}</div>}

        <div className="mk-form-grid">
          <label>
            Nombres
            <input required value={form.nombres} onChange={(e) => setForm({ ...form, nombres: e.target.value })} />
          </label>

          <label>
            Apellidos
            <input required value={form.apellidos} onChange={(e) => setForm({ ...form, apellidos: e.target.value })} />
          </label>

          <label>
            CI
            <input value={form.ci ?? ''} onChange={(e) => setForm({ ...form, ci: e.target.value })} />
          </label>

          <label>
            Teléfono
            <input required value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
          </label>

          <label>
            Correo
            <input type="email" value={form.correo ?? ''} onChange={(e) => setForm({ ...form, correo: e.target.value })} />
          </label>

          <label>
            Fecha de inscripción
            <input type="date" required value={form.fecha_registro} onChange={(e) => setForm({ ...form, fecha_registro: e.target.value })} />
          </label>

          <label className="mk-span-2">
            Programa
            <select
              required
              value={form.id_programa_externo}
              onChange={(e) => setForm({ ...form, id_programa_externo: Number(e.target.value) })}
            >
              {catalogos?.programas.map((p) => (
                <option key={p.id_programa} value={p.id_programa}>
                  {p.nombre} · {p.tipo} · {p.modalidad}
                </option>
              ))}
            </select>
          </label>

          <label>
            Procedencia
            <select value={form.procedencia} onChange={(e) => setForm({ ...form, procedencia: e.target.value })}>
              {catalogos?.procedencias.map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>

          <label>
            Canal
            <select value={form.canal} onChange={(e) => setForm({ ...form, canal: e.target.value })}>
              {catalogos?.canales.map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>

          <label className="mk-span-2">
            Observación inicial
            <textarea
              rows={4}
              value={form.observacion_inicial ?? ''}
              onChange={(e) => setForm({ ...form, observacion_inicial: e.target.value })}
              placeholder="Información adicional relevante para la inscripción."
            />
          </label>
        </div>

        <div className="mk-form-actions">
          <button type="button" className="btn" onClick={() => navigate('/marketing/inscripciones')}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={guardando || !catalogos}>
            {guardando ? 'Registrando...' : 'Registrar y completar documentación'}
          </button>
        </div>
      </form>
    </>
  );
}
