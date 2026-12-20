import React, { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DocenteMetricsPanel } from '../components/DocenteMetricsPanel';
import { MonthlyPlanTable } from '../components/MonthlyPlanTable';
import { ActivitySummaryTable } from '../components/ActivitySummaryTable';

export const DocentesView: React.FC = () => {
  const { state } = useApp();
  const docentes = state.users.filter((u) => u.roles.includes('docente'));
  const [selectedCedula, setSelectedCedula] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'metricas' | 'planificacion' | 'resumen'>('metricas');

  const selectedDocente = docentes.find((d) => d.cedula === selectedCedula) || null;

  if (selectedDocente) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div>
          <button
            type="button"
            onClick={() => setSelectedCedula(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#1E3A5F] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Lista de docentes
          </button>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-[#111827]">{selectedDocente.fullName}</h1>
              <p className="text-xs text-[#4B5563] mt-0.5">
                C.C. {selectedDocente.cedula} · {selectedDocente.email} ·{' '}
                {selectedDocente.dedication || 'TC'} ({selectedDocente.weeklyHours || 40} h/sem) · Solo lectura
              </p>
            </div>
            <div className="inline-flex p-0.5 bg-[#E5E7EB]/70 rounded-md">
              <button
                type="button"
                onClick={() => setDetailTab('metricas')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors ${
                  detailTab === 'metricas' ? 'bg-white text-[#111827] shadow-sm' : 'text-[#4B5563]'
                }`}
              >
                Métricas
              </button>
              <button
                type="button"
                onClick={() => setDetailTab('planificacion')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors ${
                  detailTab === 'planificacion' ? 'bg-white text-[#111827] shadow-sm' : 'text-[#4B5563]'
                }`}
              >
                Planificación (solo lectura)
              </button>
              <button
                type="button"
                onClick={() => setDetailTab('resumen')}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors ${
                  detailTab === 'resumen' ? 'bg-white text-[#111827] shadow-sm' : 'text-[#4B5563]'
                }`}
              >
                Resumen de Actividades
              </button>
            </div>
          </div>
        </div>

        {detailTab === 'metricas' && (
          <DocenteMetricsPanel docenteCedula={selectedDocente.cedula} />
        )}
        {detailTab === 'planificacion' && (
          <MonthlyPlanTable
            docenteCedula={selectedDocente.cedula}
            readOnly
          />
        )}
        {detailTab === 'resumen' && (
          <ActivitySummaryTable
            docenteCedula={selectedDocente.cedula}
            readOnly
          />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#111827]">Docentes</h1>
        <p className="text-sm text-[#4B5563] mt-0.5">
          Selecciona un docente para revisar sus métricas e inspección en vivo de su planificación semanal.
        </p>
      </div>

      <div className="card-surface divide-y divide-slate-200 overflow-hidden">
        {docentes.map((doc) => {
          const parallels = state.parallels.filter((p) => p.docenteCedula === doc.cedula);
          const plannedHrs = state.planningRows
            .filter((r) => r.docenteCedula === doc.cedula)
            .reduce((s, r) => s + r.hours, 0);
          const verCount = state.verifications.filter((v) => v.docenteCedula === doc.cedula).length;

          return (
            <button
              key={doc.cedula}
              type="button"
              onClick={() => {
                setSelectedCedula(doc.cedula);
                setDetailTab('metricas');
              }}
              className="w-full text-left px-5 py-4 hover:bg-[#F9FAFB] transition-colors flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#EEF3F8] border border-[#C6D4E3] flex items-center justify-center text-xs font-semibold text-[#1E3A5F] shrink-0">
                  {doc.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-[#111827] truncate">{doc.fullName}</div>
                  <div className="text-xs text-[#4B5563] mt-0.5">
                    <span className="font-mono">{doc.cedula}</span> · {doc.email}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 text-xs text-[#4B5563]">
                <div>
                  <div className="text-[#6B7280]">Dedicación</div>
                  <div className="font-medium text-[#111827]">
                    {doc.dedication || 'TC'} · {doc.weeklyHours || 40} h
                  </div>
                </div>
                <div>
                  <div className="text-[#6B7280]">Planificado</div>
                  <div className="font-medium text-[#111827]">{plannedHrs} h</div>
                </div>
                <div>
                  <div className="text-[#6B7280]">Paralelos</div>
                  <div className="font-medium text-[#111827]">
                    {parallels.length > 0 ? parallels.map((p) => p.id).join(', ') : 'Sin asignar'}
                  </div>
                </div>
                <div className="hidden sm:block">
                  <div className="text-[#6B7280]">Verificaciones</div>
                  <div className="font-medium text-[#111827]">{verCount}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

