import React from 'react';
import { Lock, Unlock, BookOpen, Edit3 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const AREA_SYLLABUS_CODES = ['DEP07PCL01', 'DEP02CON01', 'COM101'];

export const MySyllabiView: React.FC = () => {
  const { state, toggleSyllabusLock, openSyllabusFull } = useApp();

  const areaSyllabi = state.syllabi.filter((s) => AREA_SYLLABUS_CODES.includes(s.code));

  return (
    <div className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Mis Sílabos</h1>
        <p className="text-sm text-slate-500 mt-1">
          Dirección de Área asignada a Diego Fernando Cevallos Ortiz. Cambia el estado para habilitar o bloquear la edición completa.
        </p>
      </div>

      <div className="card-surface divide-y divide-slate-200 overflow-hidden">
        {areaSyllabi.map((s) => (
          <div
            key={s.code}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-[#1E3A5F]">{s.code}</span>
                <span>·</span>
                <span>Semestre {s.semester}</span>
                <span>·</span>
                <span>{s.careerCodes.join(' / ')}</span>
              </div>
              <h2 className="text-base font-semibold text-slate-900">{s.subjectName}</h2>
              <p className="text-xs text-slate-500 line-clamp-1">{s.generalObjective}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleSyllabusLock(s.code)}
                className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors ${
                  s.locked
                    ? 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200/70'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/70'
                }`}
              >
                {s.locked ? (
                  <>
                    <Lock className="w-3.5 h-3.5" /> Bloqueado (clases iniciadas)
                  </>
                ) : (
                  <>
                    <Unlock className="w-3.5 h-3.5" /> Editable (antes de inicio)
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => openSyllabusFull(s.code, false)}
                className="btn-secondary h-8"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#1E3A5F]" /> Ver
              </button>

              <button
                type="button"
                disabled={s.locked}
                onClick={() => openSyllabusFull(s.code, true)}
                className="btn-primary h-8"
              >
                <Edit3 className="w-3.5 h-3.5" /> Editar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
