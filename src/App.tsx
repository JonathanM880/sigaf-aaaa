import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { Sidebar, NavTabId, getMenuForRole } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { RoleSelectorScreen } from './components/RoleSelectorScreen';
import { CalendarView } from './views/CalendarView';
import { CoursesView } from './views/CoursesView';
import { MyCoursesView } from './views/MyCoursesView';
import { ImportView } from './views/ImportView';
import { PlanningView } from './views/PlanningView';
import { MetricsView } from './views/MetricsView';
import { DocentesView } from './views/DocentesView';
import { UsersView } from './views/UsersView';
import { MySyllabiView } from './views/MySyllabiView';
import { SyllabusFullView } from './views/SyllabusFullView';
import { ActivitySummaryView } from './views/ActivitySummaryView';
import { TeacherStatsView } from './views/TeacherStatsView';

const AppShell: React.FC = () => {
  const { state, viewingSyllabus, closeSyllabusFull } = useApp();
  const [activeTab, setActiveTab] = useState<NavTabId>('calendario');
  const [showRoleSelector, setShowRoleSelector] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const activeUser =
    state.users.find((u) => u.cedula === state.activeDocenteCedula && u.roles.includes('docente')) ||
    state.users.find((u) => u.roles.includes(state.currentRole));

  const allowed = getMenuForRole(state.currentRole, activeUser).map((i) => i.id);
  const safeTab = allowed.includes(activeTab) ? activeTab : 'calendario';

  const handleSelectTab = (tab: NavTabId) => {
    closeSyllabusFull();
    setActiveTab(tab);
  };

  const handleRoleSelected = () => {
    closeSyllabusFull();
    setActiveTab('calendario');
    setShowRoleSelector(false);
  };

  if (showRoleSelector) {
    return (
      <>
        <RoleSelectorScreen onSelectRole={() => handleRoleSelected()} />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#111827] flex flex-col">
      <TopBar onSelectTab={handleSelectTab} onChangeRoleClick={() => { closeSyllabusFull(); setShowRoleSelector(true); }} />
      <div className="flex-1 flex min-h-0">
        <Sidebar
          role={state.currentRole}
          activeUser={activeUser}
          activeTab={safeTab}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
          onSelectTab={handleSelectTab}
        />
        <main className="flex-1 min-w-0 pb-12 overflow-x-hidden">
          {viewingSyllabus ? (
            <SyllabusFullView
              code={viewingSyllabus.code}
              initialEdit={viewingSyllabus.edit}
              onClose={closeSyllabusFull}
            />
          ) : (
            <>
              {safeTab === 'calendario' && <CalendarView />}
              {safeTab === 'carreras' && <CoursesView />}
              {safeTab === 'mis_cursos' && state.currentRole === 'estudiante' && (
                <MyCoursesView onGoToCalendar={() => handleSelectTab('calendario')} />
              )}
              {safeTab === 'carga' && state.currentRole === 'encargado_carga' && <ImportView />}
              {safeTab === 'docentes' && <DocentesView />}
              {safeTab === 'usuarios' && <UsersView />}
              {safeTab === 'silabos' && <MySyllabiView />}
              {safeTab === 'planificacion' && <PlanningView />}
              {safeTab === 'resumen' && <ActivitySummaryView />}
              {safeTab === 'metricas' && <MetricsView />}
              {safeTab === 'estadisticas' && <TeacherStatsView />}
            </>
          )}
        </main>
      </div>
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
