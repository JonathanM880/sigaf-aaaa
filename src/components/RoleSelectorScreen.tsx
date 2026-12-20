import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Role } from '../types';
import { useApp } from '../context/AppContext';

interface RoleSelectorScreenProps {
  onSelectRole: (role: Role) => void;
}

const ROLE_OPTIONS: {
  role: Role;
  title: string;
  userCedula?: string;
  subtitle: string;
}[] = [
  {
    role: 'director_carrera',
    title: 'Director de Carrera',
    userCedula: '1709845123',
    subtitle: 'Paredes Núñez Alejandro · Consulta y estadísticas',
  },
  {
    role: 'encargado_carga',
    title: 'Encargado de Carga',
    userCedula: '1715432890',
    subtitle: 'Herrera Gómez Sofía · Horarios, cursos y carga',
  },
  {
    role: 'director_area',
    title: 'Director de Área',
    userCedula: '1711223344',
    subtitle: 'Cevallos Ortiz Diego Fernando · MT 20 h + Dir. Área',
  },
  {
    role: 'docente',
    title: 'Docente',
    userCedula: '1712334455',
    subtitle: 'Mendoza Vera Carlos Andrés · TC 40 h',
  },
  {
    role: 'estudiante',
    title: 'Estudiante',
    userCedula: '1726112233',
    subtitle: 'Paredes Mateo Sebastián · Verificación anónima',
  },
];

export const RoleSelectorScreen: React.FC<RoleSelectorScreenProps> = ({ onSelectRole }) => {
  const { state, setRole, setActiveDocente } = useApp();

  const handleChoose = (role: Role, cedula?: string) => {
    setRole(role);
    if (role === 'docente' && cedula) {
      setActiveDocente(cedula);
    } else if (role === 'director_area' && cedula) {
      setActiveDocente(cedula);
    }
    onSelectRole(role);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-6 border-b border-[#E5E7EB] text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#1E3A5F] text-white text-xs font-bold tracking-tight mb-1">
            SF
          </div>
          <h1 className="text-lg font-semibold tracking-tight text-[#111827]">
            SIGAD · FCA — UCE
          </h1>
          <p className="text-sm text-[#4B5563]">Selecciona un perfil</p>
        </div>

        <div className="p-3 divide-y divide-[#F3F4F6]">
          {ROLE_OPTIONS.map((opt) => {
            const matchedUser = opt.userCedula
              ? state.users.find((u) => u.cedula === opt.userCedula)
              : state.users.find((u) => u.roles.includes(opt.role));
            return (
              <button
                key={opt.role}
                type="button"
                onClick={() => handleChoose(opt.role, opt.userCedula)}
                className="w-full text-left px-3.5 py-3.5 hover:bg-[#F9FAFB] rounded-lg transition-colors flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[#EEF3F8] border border-[#C6D4E3] text-[#1E3A5F] text-xs font-semibold flex items-center justify-center shrink-0">
                    {matchedUser?.initials || 'US'}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#111827] group-hover:text-[#1E3A5F] transition-colors">
                      {opt.title}
                    </div>
                    <div className="text-xs text-[#4B5563] truncate mt-0.5">
                      {opt.subtitle}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#1E3A5F] shrink-0" />
              </button>
            );
          })}
        </div>

        <div className="px-6 py-3 bg-[#F9FAFB] border-t border-[#E5E7EB] text-center text-[11px] text-[#6B7280]">
          Período {state.period} · Facultad de Ciencias Administrativas
        </div>
      </div>
    </div>
  );
};

