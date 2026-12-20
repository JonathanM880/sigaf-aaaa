import React from 'react';
import { useApp } from '../context/AppContext';
import { MonthlyPlanTable } from '../components/MonthlyPlanTable';

export const PlanningView: React.FC = () => {
  const { state } = useApp();

  return (
    <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-6 space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Mi Planificación</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Planificación mensual de octubre 2026 conforme al formato DAC-AC-F2-003. Consulta o cambia el docente desde{' '}
          <strong className="text-slate-700">Mi Perfil</strong> en la barra superior.
        </p>
      </div>

      <MonthlyPlanTable docenteCedula={state.activeDocenteCedula} />
    </div>
  );
};
