import React, { useState } from 'react';
import { X, Lock, Unlock, BookOpen, Calendar, Award } from 'lucide-react';
import { Syllabus } from '../types';

interface SyllabusModalProps {
  syllabus: Syllabus;
  onClose: () => void;
}

export const SyllabusModal: React.FC<SyllabusModalProps> = ({ syllabus, onClose }) => {
  const [tab, setTab] = useState<'resumen' | 'unidades' | 'evaluacion' | 'bibliografia'>('resumen');

  const totalPoints = syllabus.evaluation.reduce((sum, e) => sum + e.weightPoints, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4" onClick={onClose}>
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white border border-[#E5E7EB] rounded-lg shadow-xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-[#E5E7EB] bg-[#F9FAFB]">
          <div>
            <div className="flex items-center gap-2.5 text-xs text-[#4B5563] mb-1">
              <span className="font-mono font-medium text-[#1E3A5F]">{syllabus.code}</span>
              <span>·</span>
              <span>Semestre {syllabus.semester}</span>
              <span>·</span>
              <span>{syllabus.careerCodes.join(' / ')}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                {syllabus.locked ? (
                  <>
                    <Lock className="w-3 h-3 text-[#4B5563]" /> Bloqueado
                  </>
                ) : (
                  <>
                    <Unlock className="w-3 h-3 text-emerald-700" /> Editable
                  </>
                )}
              </span>
            </div>
            <h2 className="text-lg font-semibold text-[#111827]">{syllabus.subjectName}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md text-[#4B5563] hover:bg-[#E5E7EB]/60 transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 px-6 border-b border-[#E5E7EB] bg-white">
          {[
            { id: 'resumen', label: 'Bloques 1–4' },
            { id: 'unidades', label: 'Unidades y Sem. 1–16' },
            { id: 'evaluacion', label: `Evaluación (${totalPoints} pts)` },
            { id: 'bibliografia', label: 'Bibliografía' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-[#1E3A5F] text-[#1E3A5F]'
                  : 'border-transparent text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'resumen' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="p-3.5 border border-[#E5E7EB] rounded-md bg-[#F9FAFB]">
                  <div className="text-xs text-[#4B5563]">Créditos</div>
                  <div className="text-lg font-semibold text-[#111827] mt-0.5">{syllabus.credits}</div>
                </div>
                <div className="p-3.5 border border-[#E5E7EB] rounded-md bg-[#F9FAFB]">
                  <div className="text-xs text-[#4B5563]">Carga horaria total</div>
                  <div className="text-lg font-semibold text-[#111827] mt-0.5">{syllabus.hoursTotal} h</div>
                </div>
                <div className="p-3.5 border border-[#E5E7EB] rounded-md bg-[#F9FAFB]">
                  <div className="text-xs text-[#4B5563]">Semanas lectivas</div>
                  <div className="text-lg font-semibold text-[#111827] mt-0.5">16 semanas</div>
                </div>
                <div className="p-3.5 border border-[#E5E7EB] rounded-md bg-[#F9FAFB]">
                  <div className="text-xs text-[#4B5563]">Unidades</div>
                  <div className="text-lg font-semibold text-[#111827] mt-0.5">{syllabus.units.length} unidades</div>
                </div>
              </div>

              <div className="border border-[#E5E7EB] rounded-md divide-y divide-[#E5E7EB]">
                <div className="p-4">
                  <div className="text-xs font-medium text-[#1E3A5F] mb-1">Bloque 1 · Datos informativos</div>
                  <p className="text-sm text-[#4B5563]">
                    Facultad de Ciencias Administrativas — Universidad Central del Ecuador · Período 2026-2027 ·
                    Carreras vinculadas: {syllabus.careerCodes.join(', ')}.
                  </p>
                </div>
                <div className="p-4">
                  <div className="text-xs font-medium text-[#1E3A5F] mb-1">Bloque 2 · Objetivo general</div>
                  <p className="text-sm text-[#111827] leading-relaxed">{syllabus.generalObjective}</p>
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-medium text-[#1E3A5F] mb-1">Bloque 3 · Prerrequisitos</div>
                    <p className="text-sm text-[#4B5563]">{syllabus.prerequisites}</p>
                  </div>
                  <div>
                    <div className="text-xs font-medium text-[#1E3A5F] mb-1">Bloque 4 · Correquisitos</div>
                    <p className="text-sm text-[#4B5563]">{syllabus.corequisites}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'unidades' && (
            <div className="space-y-5">
              {syllabus.units.map((unit) => (
                <div key={unit.number} className="border border-[#E5E7EB] rounded-md overflow-hidden">
                  <div className="px-4 py-3 bg-[#F9FAFB] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#1E3A5F]" />
                      <h3 className="text-sm font-semibold text-[#111827]">
                        Unidad {unit.number}: {unit.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-[#4B5563]">
                      <Calendar className="w-3.5 h-3.5" />
                      Sem. {unit.weeks[0]}–{unit.weeks[unit.weeks.length - 1]}
                    </span>
                  </div>
                  <div className="p-4 space-y-3">
                    <div className="text-xs text-[#4B5563] bg-[#F9FAFB] px-3 py-2 rounded border border-[#E5E7EB]">
                      <span className="font-medium text-[#111827]">Resultado de aprendizaje: </span>
                      {unit.learningOutcome}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {unit.topics.map((t, idx) => (
                        <div key={t.code} className="p-3 border border-[#E5E7EB] rounded-md bg-white">
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-xs font-semibold text-[#1E3A5F]">
                              {t.code} {t.title}
                            </span>
                            <span className="text-[11px] text-[#4B5563]">Sem. {unit.weeks[idx]}</span>
                          </div>
                          <ul className="space-y-1 text-xs text-[#4B5563] list-disc list-inside">
                            {t.subtopics.map((sub) => (
                              <li key={sub}>{sub}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'evaluacion' && (
            <div className="space-y-4">
              <div className="border border-[#E5E7EB] rounded-md overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-left text-xs font-medium text-[#4B5563]">
                    <tr>
                      <th className="px-4 py-2.5">Componente</th>
                      <th className="px-4 py-2.5">Detalle</th>
                      <th className="px-4 py-2.5 text-right w-28">Puntaje</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {syllabus.evaluation.map((item) => (
                      <tr key={item.component}>
                        <td className="px-4 py-3 font-medium text-[#111827]">{item.component}</td>
                        <td className="px-4 py-3 text-[#4B5563]">{item.detail}</td>
                        <td className="px-4 py-3 text-right font-semibold text-[#1E3A5F]">
                          {item.weightPoints} pts
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-[#F9FAFB] border-t border-[#E5E7EB]">
                    <tr>
                      <td className="px-4 py-2.5 font-semibold text-[#111827]" colSpan={2}>
                        Total del período
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold text-[#111827] flex items-center justify-end gap-1">
                        <Award className="w-4 h-4 text-[#1E3A5F]" />
                        {totalPoints} / 20 pts
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {tab === 'bibliografia' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-sm font-semibold text-[#111827] mb-2">Bibliografía básica</h3>
                <ul className="space-y-2 border border-[#E5E7EB] rounded-md divide-y divide-[#E5E7EB] bg-white">
                  {syllabus.bibliography.basic.map((b) => (
                    <li key={b} className="px-4 py-3 text-sm text-[#4B5563]">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#111827] mb-2">Bibliografía complementaria</h3>
                <ul className="space-y-2 border border-[#E5E7EB] rounded-md divide-y divide-[#E5E7EB] bg-white">
                  {syllabus.bibliography.complementary.map((b) => (
                    <li key={b} className="px-4 py-3 text-sm text-[#4B5563]">
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

