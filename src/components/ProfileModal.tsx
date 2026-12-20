import React from 'react';
import { X, Info, Mail, Shield, Clock, Award, CreditCard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ROLE_LABELS } from '../data/catalogs';

interface ProfileModalProps {
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({ onClose }) => {
  const { state, setActiveDocente } = useApp();
  const docentes = state.users.filter((u) => u.roles.includes('docente'));

  const currentUser = (() => {
    if (state.currentRole === 'docente' || state.currentRole === 'director_area') {
      return (
        docentes.find((u) => u.cedula === state.activeDocenteCedula) ||
        state.users.find((u) => u.roles.includes(state.currentRole)) ||
        docentes[0]
      );
    }
    return state.users.find((u) => u.roles.includes(state.currentRole)) || state.users[0];
  })();

  if (!currentUser) return null;

  const isDocenteLike =
    state.currentRole === 'docente' || state.currentRole === 'director_area';
  const isValeriaTP = currentUser.cedula === '1720556677' || currentUser.dedication === 'TP';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#EEF3F8] border border-[#C6D4E3] flex items-center justify-center text-[#1E3A5F] font-semibold text-lg shrink-0">
              {currentUser.initials}
            </div>
            <div>
              <div className="text-xs font-medium text-[#1E3A5F] mb-0.5">Mi Perfil</div>
              <h2 className="text-base font-semibold text-slate-900">{currentUser.fullName}</h2>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                <span>{currentUser.email}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {isDocenteLike && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Cambiar docente activo (No. C.C.)
              </label>
              <select
                value={currentUser.cedula}
                onChange={(e) => setActiveDocente(e.target.value)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 font-medium"
              >
                {docentes.map((d) => (
                  <option key={d.cedula} value={d.cedula}>
                    {d.cedula} — {d.fullName} ({d.dedication || 'Docente'} · {d.weeklyHours || 40} h)
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
              <div className="text-slate-500 flex items-center gap-1.5 mb-1">
                <CreditCard className="w-3.5 h-3.5" /> No. C.C.
              </div>
              <div className="font-mono font-semibold text-slate-900 text-sm">
                {currentUser.cedula}
              </div>
            </div>

            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
              <div className="text-slate-500 flex items-center gap-1.5 mb-1">
                <Shield className="w-3.5 h-3.5" /> Rol activo
              </div>
              <div className="font-semibold text-slate-900 text-sm">
                {ROLE_LABELS[state.currentRole]}
              </div>
            </div>

            {currentUser.dedication && (
              <>
                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
                  <div className="text-slate-500 mb-1">Modalidad de contratación</div>
                  <div className="font-semibold text-slate-900 text-sm">
                    {currentUser.contractModality || 'Nombramiento'}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70">
                  <div className="text-slate-500 flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" /> Tiempo de dedicación
                    </span>
                    {isValeriaTP && (
                      <span
                        title="Nota del manual oficial: en Tiempo Parcial figura 10 h en pág. 6 y 12 h / 192 h en pág. 7. Se utiliza 12 h."
                        className="text-slate-400 hover:text-[#1E3A5F] cursor-help"
                      >
                        <Info className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-slate-900 text-sm">
                    {currentUser.dedication} · {currentUser.weeklyHours || 40} h/semana
                  </div>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 sm:col-span-2">
                  <div className="text-slate-500 flex items-center justify-between mb-1">
                    <span className="flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" /> Categoría docente
                    </span>
                    <span
                      title={`Régimen: ${currentUser.regime || 'LOES'}`}
                      className="text-slate-400 hover:text-[#1E3A5F] cursor-help"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="font-semibold text-slate-900 text-sm">
                    {currentUser.category || 'Titular'}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {currentUser.regime || 'LOES'}
                  </div>
                </div>
              </>
            )}

            {state.currentRole === 'estudiante' && (
              <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 sm:col-span-2">
                <div className="text-slate-500 mb-1">Cursos matriculados</div>
                <div className="font-semibold text-slate-900 text-sm">
                  {state.studentEnrolledParallels.join(', ') || 'Ninguno'}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button type="button" onClick={onClose} className="btn-primary">
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};

