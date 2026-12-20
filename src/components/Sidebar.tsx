import React from 'react';
import {
  Calendar,
  GraduationCap,
  Users,
  UserCog,
  FileSpreadsheet,
  BookOpen,
  ClipboardList,
  Table2,
  BarChart3,
  LineChart,
  BookmarkCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { Role, User } from '../types';
import { ROLE_LABELS } from '../data/catalogs';

export type NavTabId =
  | 'calendario'
  | 'carreras'
  | 'mis_cursos'
  | 'carga'
  | 'docentes'
  | 'usuarios'
  | 'silabos'
  | 'planificacion'
  | 'resumen'
  | 'metricas'
  | 'estadisticas';

export interface NavItem {
  id: NavTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}

const TAB_ICONS: Record<NavTabId, React.FC<{ className?: string }>> = {
  calendario: Calendar,
  carreras: GraduationCap,
  mis_cursos: BookmarkCheck,
  carga: FileSpreadsheet,
  docentes: Users,
  usuarios: UserCog,
  silabos: BookOpen,
  planificacion: ClipboardList,
  resumen: Table2,
  metricas: LineChart,
  estadisticas: BarChart3,
};

export function getMenuForRole(role: Role, activeUser?: User): NavItem[] {
  const mk = (id: NavTabId, label: string): NavItem => ({ id, label, icon: TAB_ICONS[id] });

  if (role === 'director_carrera') {
    return [
      mk('calendario', 'Calendario'),
      mk('carreras', 'Carreras'),
      mk('docentes', 'Docentes'),
      mk('usuarios', 'Usuarios'),
      mk('resumen', 'Resumen de Actividades'),
      mk('estadisticas', 'Estadísticas Docentes'),
    ];
  }
  if (role === 'encargado_carga') {
    return [
      mk('calendario', 'Calendario'),
      mk('carreras', 'Carreras'),
      mk('carga', 'Carga e Importación'),
    ];
  }
  if (role === 'director_area') {
    const isAlsoDocente = !!activeUser?.roles.includes('docente');
    const items = [
      mk('calendario', 'Calendario'),
      mk('carreras', 'Carreras'),
      mk('silabos', 'Mis Sílabos'),
    ];
    if (isAlsoDocente) {
      items.push(mk('planificacion', 'Mi Planificación'));
      items.push(mk('resumen', 'Resumen de Actividades'));
    }
    return items;
  }
  if (role === 'docente') {
    return [
      mk('calendario', 'Calendario'),
      mk('carreras', 'Carreras'),
      mk('planificacion', 'Mi Planificación'),
      mk('resumen', 'Resumen de Actividades'),
      mk('metricas', 'Mis Métricas'),
    ];
  }
  // estudiante
  return [
    mk('calendario', 'Calendario'),
    mk('carreras', 'Cursos'),
  ];
}

interface SidebarProps {
  role: Role;
  activeUser?: User;
  activeTab: NavTabId;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onSelectTab: (tab: NavTabId) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  role,
  activeUser,
  activeTab,
  collapsed,
  onToggleCollapse,
  onSelectTab,
}) => {
  const items = getMenuForRole(role, activeUser);

  return (
    <aside
      className={`no-print shrink-0 bg-white border-r border-[#E5E7EB] flex flex-col transition-all duration-200 sticky top-14 h-[calc(100vh-3.5rem)] z-20 ${
        collapsed ? 'w-[60px]' : 'w-[230px]'
      }`}
    >
      <div className="px-2.5 py-3 border-b border-[#F3F4F6] flex items-center justify-between gap-2">
        {!collapsed && (
          <div className="min-w-0 pl-1">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7280] truncate">
              Perfil activo
            </div>
            <div className="text-xs font-semibold text-[#1E3A5F] truncate">
              {ROLE_LABELS[role]}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          title={collapsed ? 'Expandir menú' : 'Contraer menú'}
          aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
          className={`p-1.5 rounded-md text-[#6B7280] hover:text-[#111827] hover:bg-[#F3F4F6] transition-colors shrink-0 ${
            collapsed ? 'mx-auto' : ''
          }`}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
      </div>

      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={collapsed ? item.label : undefined}
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-[#EEF3F8] text-[#1E3A5F]'
                  : 'text-[#4B5563] hover:bg-[#F9FAFB] hover:text-[#111827]'
              } ${collapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#1E3A5F]' : 'text-[#6B7280]'}`}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div className="px-3.5 py-3 border-t border-[#F3F4F6] text-[11px] text-[#6B7280]">
          UCE · FCA
        </div>
      )}
    </aside>
  );
};

