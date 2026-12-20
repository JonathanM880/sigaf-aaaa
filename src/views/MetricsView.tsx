import React from 'react';
import { useApp } from '../context/AppContext';
import { DocenteMetricsPanel } from '../components/DocenteMetricsPanel';

export const MetricsView: React.FC = () => {
  const { state, setActiveDocente } = useApp();
  const docentes = state.users.filter((u) => u.roles.includes('docente'));
  const current = docentes.find((d) => d.cedula === state.activeDocenteCedula) || docentes[0];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Mis Métricas</h1>
          <p className="text-sm text-[#4B5563] mt-0.5">
            Seguimiento de horas, avance del sílabo y verificaciones anónimas de {current?.fullName}.
          </p>
        </div>

        <select
          value={current?.cedula || ''}
          onChange={(e) => setActiveDocente(e.target.value)}
          className="h-9 px-3 text-xs font-medium bg-white border border-[#D1D5DB] rounded-md focus:outline-none focus:border-[#1E3A5F]"
        >
          {docentes.map((d) => (
            <option key={d.cedula} value={d.cedula}>
              {d.fullName} ({d.dedication || 'Docente'})
            </option>
          ))}
        </select>
      </div>

      {current && <DocenteMetricsPanel docenteCedula={current.cedula} />}
    </div>
  );
};

