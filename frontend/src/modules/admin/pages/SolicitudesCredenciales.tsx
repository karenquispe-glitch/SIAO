import { useEffect, useState } from 'react';
import { PageHeader } from '../../../shared/components/PageHeader';
import { StatusBadge } from '../../../shared/components/StatusBadge';
import { getSolicitudes, marcarEnviada } from '../services/admin.service';
import type { SolicitudCredencial } from '../../../shared/types/database';

export default function SolicitudesCredenciales() {
  const [rows, setRows] = useState<SolicitudCredencial[]>([]);
  const load = () => getSolicitudes().then(setRows);
  useEffect(() => { load(); }, []);

  return <>
    <PageHeader title="Solicitudes de credenciales" subtitle="Marketing solicita; Administrador atiende y registra el envío." />
    <div className="table-wrap"><table className="table">
      <thead><tr><th>Estudiante</th><th>Programa</th><th>Fecha</th><th>Estado</th><th>Acción</th></tr></thead>
      <tbody>{rows.map(r => <tr key={r.id_solicitud}>
        <td>{r.estudiante}</td><td>{r.programa}</td><td>{r.fecha_solicitud}</td><td><StatusBadge value={r.estado} /></td>
        <td>{r.estado === 'PENDIENTE' && <button className="btn btn-accent" onClick={() => marcarEnviada(r.id_solicitud).then(load)}>Marcar accesos enviados</button>}</td>
      </tr>)}</tbody>
    </table></div>
  </>;
}
