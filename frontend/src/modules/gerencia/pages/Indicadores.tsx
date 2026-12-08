import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { getIndicadores, type IndicadoresGerencia } from '../services/gerencia.service';
import '../gerencia.css';

export default function Indicadores() {
  const [data, setData] = useState<IndicadoresGerencia | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { getIndicadores().then(setData).catch(e => setError(e.message)); }, []);
  if (error) return <div className="error">{error}</div>;
  if (!data) return <div className="card">Cargando indicadores...</div>;
  const max = Math.max(1, ...data.por_programa.map(x => Number(x.inscripciones)));
  return <>
    <PageHeader title="Indicadores" subtitle="Análisis consolidado. Las estadísticas detalladas se concentran en esta pantalla." />
    <section className="card">
      <h3 className="section-title">Inscripciones por programa</h3>
      <div className="mini-bars">{data.por_programa.map(row => <div className="mini-row" key={row.id_programa}>
        <span>{row.programa}</span><div className="mini-bar"><span style={{width:`${Number(row.inscripciones)/max*100}%`}}/></div><strong>{row.inscripciones}</strong>
      </div>)}</div>
    </section>
    <div className="gerencia-layout">
      <section className="card"><h3 className="section-title">Estado documental</h3><table className="table"><tbody>{data.estados_documentales.map(x=><tr key={x.estado}><td>{x.estado}</td><td><strong>{x.total}</strong></td></tr>)}</tbody></table></section>
      <section className="card"><h3 className="section-title">Estado financiero</h3><table className="table"><tbody>{data.finanzas.map(x=><tr key={x.estado}><td>{x.estado}</td><td>{x.total} caso(s)</td><td>Bs {Number(x.saldo_total || 0).toFixed(2)}</td></tr>)}</tbody></table></section>
    </div>
  </>;
}
