import React, { useMemo, useState } from 'react';
import { ArrowLeft, BookOpen, Clock, Users, KeyRound, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCurriculumForCareer } from '../data/seedSyllabi';
import { CareerCode, CourseParallel } from '../types';
import { DAY_SHORT, TIME_SLOTS } from '../data/catalogs';

export const CoursesView: React.FC = () => {
  const { state, openSyllabusFull } = useApp();
  const [selectedCareerCode, setSelectedCareerCode] = useState<CareerCode | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number>(1);
  const [selectedParallel, setSelectedParallel] = useState<CourseParallel | null>(null);

  const selectedCareer = state.careers.find((c) => c.code === selectedCareerCode) || null;

  const subjectsForSemester = useMemo(() => {
    if (!selectedCareerCode) return [];
    const cur = getCurriculumForCareer(selectedCareerCode);
    const items = cur[selectedSemester] || [];
    // Also include any custom parallels added in Carga e Importación for this career+semester
    const extraCodes = state.parallels
      .filter(
        (p) =>
          p.careerCode === selectedCareerCode &&
          p.semester === selectedSemester &&
          !items.some((i) => i.code === p.syllabusCode)
      )
      .map((p) => ({ code: p.syllabusCode, name: p.subjectName }));
    const merged = [...items];
    for (const ex of extraCodes) {
      if (!merged.some((m) => m.code === ex.code)) merged.push(ex);
    }
    return merged;
  }, [selectedCareerCode, selectedSemester, state.parallels]);

  const parallelScheduleBlocks = useMemo(() => {
    if (!selectedParallel) return [];
    return state.scheduleBlocks.filter(
      (b) =>
        b.parallelId === selectedParallel.id &&
        (b.activityCode === '1.1' || b.activityCode === '1.5')
    );
  }, [selectedParallel, state.scheduleBlocks]);

  // Step 1: Strictly 6 clean cards (3x2 grid)
  if (!selectedCareer) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Carreras</h1>
          <p className="text-sm text-slate-500 mt-1">
            Selecciona una carrera para consultar asignaturas, sílabos y horarios por paralelo.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {state.careers.map((career) => {
            const ownParallelCount = state.parallels.filter(
              (p) => p.careerCode === career.code
            ).length;
            return (
              <button
                key={career.code}
                type="button"
                onClick={() => {
                  setSelectedCareerCode(career.code);
                  setSelectedSemester(
                    career.code === 'AE' ? 2 : career.code === 'DAE' ? 7 : career.code === 'AP' ? 5 : 1
                  );
                  setSelectedParallel(null);
                }}
                className="group text-left card-surface p-5 hover:border-[#1E3A5F] hover:shadow-md transition-all flex flex-col justify-between min-h-[138px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-mono font-semibold text-[#1E3A5F] bg-[#EEF3F8] px-2 py-0.5 rounded">
                      {career.code}
                    </span>
                    <span className="text-xs text-[#4B5563]">{career.modality}</span>
                  </div>
                  <h2 className="text-base font-semibold text-[#111827] group-hover:text-[#1E3A5F] transition-colors">
                    {career.name}
                  </h2>
                </div>

                <div className="flex items-center justify-between text-xs text-[#6B7280] mt-4 pt-3 border-t border-[#F3F4F6]">
                  <span>9 semestres</span>
                  <span>
                    {ownParallelCount} {ownParallelCount === 1 ? 'paralelo activo' : 'paralelos activos'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Back + Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={() => {
              setSelectedCareerCode(null);
              setSelectedParallel(null);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#1E3A5F] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Todas las carreras
          </button>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl font-semibold text-[#111827]">{selectedCareer.name}</h1>
            <span className="text-xs font-mono font-semibold text-[#1E3A5F] bg-[#EEF3F8] px-2 py-0.5 rounded">
              {selectedCareer.code}
            </span>
            <span className="text-xs text-[#4B5563]">· {selectedCareer.modality}</span>
          </div>
        </div>
      </div>

      {/* Semester bar 1..9 */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <span className="text-xs font-medium text-[#4B5563] mr-1 shrink-0">Semestre:</span>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((sem) => {
          const active = selectedSemester === sem;
          return (
            <button
              key={sem}
              type="button"
              onClick={() => {
                setSelectedSemester(sem);
                setSelectedParallel(null);
              }}
              className={`h-8 min-w-[40px] px-3 rounded-md text-xs font-medium border transition-colors shrink-0 ${active
                  ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white'
                  : 'bg-white border-[#E5E7EB] text-[#374151] hover:border-[#1E3A5F]/50'
                }`}
            >
              {sem}
            </button>
          );
        })}
      </div>

      {/* Subjects List */}
      <div className="bg-white border border-[#E5E7EB] rounded-lg divide-y divide-[#E5E7EB]">
        {subjectsForSemester.map((subj) => {
          const syllabus = state.syllabi.find((s) => s.code === subj.code);
          // STRICTLY filter parallels belonging ONLY to this careerCode (zero cross-career leaks!)
          const ownParallels = state.parallels.filter(
            (p) => p.careerCode === selectedCareer.code && p.syllabusCode === subj.code
          );
          const sharedWithOtherCareer =
            syllabus && syllabus.careerCodes.filter((c) => c !== selectedCareer.code).length > 0;

          return (
            <div key={subj.code} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-mono font-medium text-[#1E3A5F]">{subj.code}</span>
                  {sharedWithOtherCareer && (
                    <span className="text-[11px] text-[#6B7280] bg-[#F3F4F6] px-1.5 py-0.5 rounded">
                      Sílabo compartido con{' '}
                      {syllabus?.careerCodes.filter((c) => c !== selectedCareer.code).join(', ')}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-medium text-[#111827]">{subj.name}</h3>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {ownParallels.length > 0 ? (
                    ownParallels.map((p) => {
                      const isSel = selectedParallel?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedParallel(isSel ? null : p)}
                          className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors ${isSel
                              ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                              : 'bg-[#F9FAFB] text-[#374151] border-[#D1D5DB] hover:border-[#1E3A5F]'
                            }`}
                        >
                          {p.parallel}
                        </button>
                      );
                    })
                  ) : (
                    <span className="text-xs text-[#9CA3AF]">Sin paralelos asignados en este período</span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => syllabus && openSyllabusFull(syllabus.code, false)}
                  disabled={!syllabus}
                  className="btn-secondary h-8"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#1E3A5F]" />
                  Ver sílabo
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Parallel Weekly Schedule (07:00 - 21:00) */}
      {selectedParallel && (
        <div className="bg-white border border-[#E5E7EB] rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                Horario semanal — {selectedParallel.subjectName} ({selectedParallel.id})
              </h3>
              <div className="flex flex-wrap items-center gap-4 text-xs text-[#4B5563] mt-1">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> {selectedParallel.room}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> {selectedParallel.studentCount} estudiantes
                </span>
                <span className="inline-flex items-center gap-1">
                  <KeyRound className="w-3.5 h-3.5" /> Clave:{' '}
                  <code className="font-mono text-[#1E3A5F] font-medium">
                    {selectedParallel.enrollmentKey}
                  </code>
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSelectedParallel(null)}
              className="text-xs text-[#4B5563] hover:text-[#111827]"
            >
              Cerrar horario
            </button>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              <div className="grid grid-cols-[60px_repeat(6,1fr)] bg-[#F9FAFB] border-b border-[#E5E7EB]">
                <div className="py-2 text-center text-[11px] font-medium text-[#6B7280] border-r border-[#E5E7EB]">
                  <Clock className="w-3.5 h-3.5 mx-auto" />
                </div>
                {[1, 2, 3, 4, 5, 6].map((d) => (
                  <div
                    key={d}
                    className="px-2 py-2 text-xs font-semibold text-[#374151] text-center border-r last:border-r-0 border-[#E5E7EB]"
                  >
                    {DAY_SHORT[d]}
                  </div>
                ))}
              </div>

              {TIME_SLOTS.slice(0, -1).map((slot) => (
                <div
                  key={slot}
                  className="grid grid-cols-[60px_repeat(6,1fr)] border-b last:border-b-0 border-[#E5E7EB] h-9"
                >
                  <div className="text-[10px] text-[#6B7280] text-right pr-2 pt-1 border-r border-[#E5E7EB] bg-[#F9FAFB]">
                    {slot}
                  </div>
                  {[1, 2, 3, 4, 5, 6].map((dow) => {
                    const starting = parallelScheduleBlocks.find(
                      (b) => b.dayOfWeek === dow && b.startTime === slot
                    );
                    return (
                      <div
                        key={`${dow}-${slot}`}
                        className="relative border-r last:border-r-0 border-[#E5E7EB]"
                      >
                        {starting && (
                          <div
                            style={{
                              height: `${Math.max(
                                1,
                                Number(starting.endTime.split(':')[0]) -
                                Number(starting.startTime.split(':')[0])
                              ) *
                                36 -
                                2
                                }px`,
                            }}
                            className="absolute left-0.5 right-0.5 top-0.5 z-10 px-2 py-1 rounded bg-[#EEF3F8] border border-[#1E3A5F]/40 text-[10px] text-[#1E3A5F] overflow-hidden"
                          >
                            <div className="font-semibold">
                              {starting.startTime}–{starting.endTime}
                            </div>
                            <div className="truncate">
                              {starting.activityCode === '1.5' ? 'PAE' : 'Clase'} ·{' '}
                              {starting.room || selectedParallel.room}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

