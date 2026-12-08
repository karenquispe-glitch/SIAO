import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getResumen, type ResumenGerencia } from '../services/gerencia.service';
import { getResumenSeguimientos, type ResumenSeguimientos } from '../../seguimientos/services/seguimientos.service';
import '../gerencia.css';

export default function InicioEjecutivo() {
  const [data, setData] = useState<ResumenGerencia | null>(null);
  const [seguimientos, setSeguimientos] = useState<ResumenSeguimientos | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getResumen(), getResumenSeguimientos('GERENCIA')])
      .then(([resumen, seg]) => { setData(resumen); setSeguimientos(seg); })
      .catch(e => setError(e.message));
  }, []);
  if (error) return <div className="error">{error}</div>;
  if (!data) return <div className="card">Cargando resumen ejecutivo...</div>;

  const k = data.indicadores;
  return <>
    <PageHeader title="Inicio Ejecutivo" subtitle="Estado actual de la sede, prioridades y áreas que requieren atención." />
    <div className="gerencia-kpis">
      <Kpi label="Inscripciones activas" value={k.inscripciones_activas} />
      <Kpi label="Expedientes completos" value={k.expedientes_completos} />
      <Kpi label="Pendientes de revisión" value={k.pendientes_revision} />
      <Kpi label="Documentación observada" value={k.documentacion_observada} />
      <Kpi label="Credenciales pendientes" value={k.credenciales_pendientes} />
      <Kpi label="Alertas críticas" value={k.alertas_criticas} />
    </div>

    {seguimientos && (seguimientos.demorados > 0 || seguimientos.criticos > 0) && <div className="card" style={{marginBottom:18,borderLeft:'4px solid var(--danger)'}}>
      <div style={{display:'flex',justifyContent:'space-between',gap:16,alignItems:'center',flexWrap:'wrap'}}>
        <div><strong style={{color:'var(--primary)'}}>Alerta de tiempos de respuesta</strong><p style={{margin:'6px 0 0',color:'var(--muted)'}}>Hay {seguimientos.demorados} caso(s) demorados y {seguimientos.criticos} crítico(s) sin actualización dentro del tiempo esperado.</p></div>
        <Link className="btn btn-primary" to="/seguimientos">Consultar historial</Link>
      </div>
    </div>}

    <div className="gerencia-layout">
      <section className="card">
        <h3 className="section-title">Atención requerida</h3>
        <div className="gerencia-list">
          {data.atencion.length === 0 ? <div className="empty">No hay situaciones prioritarias.</div> : data.atencion.map((item, i) =>
            <div className="attention-item" key={i}>
              <span className={`severity ${item.nivel}`}>{item.nivel}</span>
              <h4>{item.titulo}</h4><p>{item.detalle}</p>
            </div>
          )}
        </div>
      </section>
      <section className="card">
        <h3 className="section-title">Estado por área</h3>
        <div className="gerencia-list">
          {data.areas.map(area => <div className="area-item" key={area.area}>
            <div><strong>{area.area}</strong><br/><small>{area.detalle}</small></div>
            <span className={`severity ${area.estado}`}>{area.estado}</span>
          </div>)}
        </div>
      </section>
    </div>
  </>;
}
function Kpi({ label, value }: { label: string; value: number }) { return <div className="gerencia-kpi"><span>{label}</span><strong>{value}</strong></div>; }
