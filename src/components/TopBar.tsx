import React, { useState } from 'react';
import { RotateCcw, ArrowLeftRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ProfileModal } from './ProfileModal';
import { NavTabId } from './Sidebar';

export type { NavTabId };

interface TopBarProps {
  onSelectTab: (tab: NavTabId) => void;
  onChangeRoleClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onSelectTab, onChangeRoleClick }) => {
  const { state, resetData, closeSyllabusFull } = useApp();
  const [showProfile, setShowProfile] = useState(false);

  const currentUser = (() => {
    if (state.currentRole === 'docente' || state.currentRole === 'director_area') {
      return (
        state.users.find(
          (u) => u.cedula === state.activeDocenteCedula && u.roles.includes('docente')
        ) || state.users.find((u) => u.roles.includes(state.currentRole))
      );
    }
    return state.users.find((u) => u.roles.includes(state.currentRole));
  })();

  const handleBrandClick = () => {
    closeSyllabusFull();
    onSelectTab('calendario');
  };

  const handleReset = () => {
    if (window.confirm('¿Restablecer todos los datos al estado inicial? Se perderán los cambios locales.')) {
      resetData();
      onSelectTab('calendario');
    }
  };

  return (
    <>
      <header className="no-print sticky top-0 z-30 h-14 bg-white border-b border-[#E5E7EB]">
        <div className="h-full px-4 flex items-center justify-between gap-4">
          <button type="button" onClick={handleBrandClick} className="flex items-center gap-2.5 shrink-0 focus:outline-none">
            <span className="w-6 h-6 rounded-md bg-[#1E3A5F] text-white text-[10px] font-bold flex items-center justify-center tracking-tight" aria-hidden="true">SF</span>
            <span className="text-sm font-semibold tracking-tight text-[#111827] whitespace-nowrap">SIGAD · FCA</span>
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex items-center gap-1.5 h-8 px-2.5 text-xs text-[#4B5563] bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg">
              <span>Período</span>
              <span className="font-semibold text-[#111827]">{state.period}</span>
            </div>
            {currentUser && (
              <button type="button" onClick={() => setShowProfile(true)} title="Mi Perfil" className="h-8 pl-1.5 pr-2.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F9FAFB] hover:border-[#D1D5DB] flex items-center gap-2 transition-colors">
                <span className="w-5 h-5 rounded-full bg-[#EEF3F8] text-[#1E3A5F] text-[10px] font-semibold flex items-center justify-center shrink-0">{currentUser.initials}</span>
                <span className="hidden md:inline text-xs font-medium text-[#111827] max-w-[140px] truncate">Mi Perfil</span>
              </button>
            )}
            <button type="button" onClick={() => { closeSyllabusFull(); onChangeRoleClick(); }} className="h-8 px-2.5 rounded-lg border border-[#E5E7EB] bg-white text-xs font-medium text-[#4B5563] hover:text-[#1E3A5F] hover:bg-[#F9FAFB] hover:border-[#D1D5DB] inline-flex items-center gap-1.5 transition-colors">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Cambiar rol</span>
            </button>
            <button type="button" onClick={handleReset} title="Restablecer datos" aria-label="Restablecer datos" className="h-8 w-8 flex items-center justify-center rounded-lg border border-[#E5E7EB] bg-white text-[#4B5563] hover:text-[#111827] hover:bg-[#F9FAFB] transition-colors">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </>
  );
};
