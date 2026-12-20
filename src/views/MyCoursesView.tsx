import React, { useState } from 'react';
import { BookOpen, Calendar, Plus, Clock, MapPin, User, KeyRound, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAY_SHORT } from '../data/catalogs';

interface MyCoursesViewProps {
  onGoToCalendar: () => void;
}

export const MyCoursesView: React.FC<MyCoursesViewProps> = ({ onGoToCalendar }) => {
  const { state, enrollStudentByKey, openSyllabusFull } = useApp();
  const [showJoin, setShowJoin] = useState(false);
  const [joinKey, setJoinKey] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const student = state.users.find((u) => u.roles.includes('estudiante'));
  const enrolledParallels = state.parallels.filter((p) =>
    state.studentEnrolledParallels.includes(p.id)
  );

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = enrollStudentByKey(joinKey);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setJoinKey('');
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Clean Header (NO photo, only initials + email) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-[#EEF3F8] border border-[#C6D4E3] text-[#1E3A5F] font-semibold text-sm flex items-center justify-center shrink-0">
            {student?.initials || 'MP'}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Mis Cursos</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {student?.email || 'msparedes@uce.edu.ec'} · {enrolledParallels.length}{' '}
              {enrolledParallels.length === 1 ? 'curso matriculado' : 'cursos matriculados'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowJoin((v) => !v);
            setFeedback(null);
          }}
          className="btn-primary h-9"
        >
          <Plus className="w-3.5 h-3.5" /> Unirme a un curso con clave
        </button>
      </div>

      {/* Discreet Join Panel */}
      {showJoin && (
        <form
          onSubmit={handleJoin}
          className="card-surface p-5 flex flex-col sm:flex-row sm:items-end gap-3"
        >
          <div className="flex-1 space-y-1.5">
            <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#1E3A5F]" />
              Clave de matrícula
            </label>
            <input
              autoFocus
              type="text"
              value={joinKey}
              onChange={(e) => setJoinKey(e.target.value.toUpperCase())}
              placeholder="Ej. AE7-SIG-26 o AE2-CC2-26"
              className="w-full h-9 px-3 text-sm font-mono border border-slate-200 rounded-lg bg-white"
            />
            <div className="text-[11px] text-slate-500">
              Claves válidas de ejemplo:{' '}
              <button
                type="button"
                onClick={() => setJoinKey('AE7-SIG-26')}
                className="font-mono text-[#1E3A5F] hover:underline"
              >
                AE7-SIG-26
              </button>
              {' · '}
              <button
                type="button"
                onClick={() => setJoinKey('AE2-CC2-26')}
                className="font-mono text-[#1E3A5F] hover:underline"
              >
                AE2-CC2-26
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button type="submit" className="btn-primary h-9">
              Matricularme
            </button>
            <button
              type="button"
              onClick={() => setShowJoin(false)}
              className="btn-secondary h-9 px-2.5"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {feedback && (
            <div
              className={`sm:col-span-full w-full text-xs px-3 py-2 rounded-lg border ${feedback.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
                }`}
            >
              {feedback.text}
            </div>
          )}
        </form>
      )}

      {/* Enrolled Courses Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {enrolledParallels.map((p) => {
          const doc = state.users.find((u) => u.cedula === p.docenteCedula);
          const blocks = state.scheduleBlocks
            .filter(
              (b) =>
                b.parallelId === p.id &&
                (b.activityCode === '1.1' || b.activityCode === '1.5')
            )
            .sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime));

          return (
            <div
              key={p.id}
              className="card-surface p-6 flex flex-col justify-between gap-5 hover:border-slate-300 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-[#1E3A5F] bg-[#EEF3F8] px-2 py-0.5 rounded-md">
                      {p.syllabusCode}
                    </span>
                    <span className="font-mono text-xs font-medium text-slate-600">
                      {p.parallel}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">{p.modality}</span>
                </div>

                <h2 className="text-lg font-semibold text-slate-900">{p.subjectName}</h2>

                <div className="space-y-2 text-xs text-slate-600 pt-1">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{doc?.fullName || p.docenteCedula}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{p.room}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      {blocks.length > 0 ? (
                        blocks.map((b) => (
                          <div key={b.id}>
                            <span className="font-medium text-slate-800">
                              {DAY_SHORT[b.dayOfWeek]}
                            </span>{' '}
                            {b.startTime}–{b.endTime}{' '}
                            {b.activityCode === '1.5' && (
                              <span className="text-slate-400">(PAE)</span>
                            )}
                          </div>
                        ))
                      ) : (
                        <span className="text-slate-400">Horario por confirmar</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2.5">
                <span className="text-[11px] text-slate-500">
                  Verificación anónima desde el Calendario
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openSyllabusFull(p.syllabusCode, false)}
                    className="btn-secondary h-8"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#1E3A5F]" /> Ver sílabo
                  </button>
                  <button
                    type="button"
                    onClick={onGoToCalendar}
                    className="btn-primary h-8"
                  >
                    <Calendar className="w-3.5 h-3.5" /> Ir al calendario
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

