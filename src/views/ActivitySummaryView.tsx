import React from 'react';
import { useApp } from '../context/AppContext';
import { ActivitySummaryTable } from '../components/ActivitySummaryTable';

export const ActivitySummaryView: React.FC = () => {
  const { state, setActiveDocente } = useApp();
  const isDirector = state.currentRole === 'director_carrera';
  const docentes = state.users.filter((u) => u.roles.includes('docente'));
  const current = docentes.find((d) => d.cedula === state.activeDocenteCedula) || docentes[0];

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Resumen de Actividades</h1>
          <p className="text-sm text-[#4B5563] mt-0.5">
            Consolidado mensual calculado automáticamente en vivo desde Mi Planificación.
            {isDirector && ' Vista de consulta en solo lectura.'}
          </p>
        </div>

        {isDirector && (
          <select
            aria-label="Seleccionar docente"
            value={current?.cedula || ''}
            onChange={(e) => setActiveDocente(e.target.value)}
            className="h-9 pl-3 pr-8 text-xs font-medium bg-white border border-[#E5E7EB] rounded-lg shadow-sm"
          >
            {docentes.map((d) => (
              <option key={d.cedula} value={d.cedula}>
                {d.fullName} ({d.dedication || 'TC'} · {d.weeklyHours || 40} h)
              </option>
            ))}
          </select>
        )}
      </div>

      {current && (
        <ActivitySummaryTable docenteCedula={current.cedula} readOnly={isDirector} />
      )}
    </div>
  );
};

