import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { getPortal } from '../services/portal.service';

export default function Inicio() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { getPortal().then(setData); }, []);
  if (!data) return <div className="card">Cargando portal...</div>;

  return <>
    <PageHeader title="Mi proceso" subtitle="Estado de tu inscripción, documentación y accesos." />
    <div className="grid">
      <div className="card"><small>Programa</small><h3>{data.inscripcion?.programa}</h3></div>
      <div className="card"><small>Estado</small><p><StatusBadge value={data.inscripcion?.estado_inscripcion || '-'} /></p></div>
      <div className="card"><small>Documentación</small><div className="metric">{data.documentacion?.validados || 0}/{data.documentacion?.requisitos_obligatorios || 0}</div></div>
      <div className="card"><small>Accesos</small><p><StatusBadge value={data.inscripcion?.estado_credenciales || 'NO_SOLICITADO'} /></p></div>
    </div>
  </>;
}
