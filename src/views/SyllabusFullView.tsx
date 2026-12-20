import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  FileDown,
  Edit3,
  Save,
  X,
  Plus,
  Trash2,
  ExternalLink,
  Check,
  Lock,
  Unlock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BibliographyEntry, Syllabus } from '../types';
import { normalizeSyllabus } from '../utils/syllabusDefaults';

interface SyllabusFullViewProps {
  code: string;
  initialEdit?: boolean;
  onClose: () => void;
}

const ANCHORS = [
  { id: 'sec-datos', label: 'Datos' },
  { id: 'sec-descripcion', label: 'Descripción' },
  { id: 'sec-caces', label: 'CACES' },
  { id: 'sec-evaluacion', label: 'Evaluación' },
  { id: 'sec-unidades', label: 'Unidades 1–16' },
  { id: 'sec-bibliografia', label: 'Bibliografía' },
  { id: 'sec-normativa', label: 'Normativa' },
  { id: 'sec-firmas', label: 'Firmas' },
];

const EVAL_COLORS = ['#1E3A5F', '#2563EB', '#D97706', '#059669'];

export const SyllabusFullView: React.FC<SyllabusFullViewProps> = ({
  code,
  initialEdit = false,
  onClose,
}) => {
  const { state, upsertSyllabus, notify } = useApp();
  const rawSyllabus = state.syllabi.find((s) => s.code === code);
  const syllabus = useMemo(
    () => (rawSyllabus ? normalizeSyllabus(rawSyllabus) : null),
    [rawSyllabus]
  );

  const canEditRole =
    state.currentRole === 'director_area' &&
    !!syllabus &&
    !syllabus.locked &&
    ['DEP07PCL01', 'DEP02CON01', 'COM101'].includes(syllabus.code);

  const [isEditing, setIsEditing] = useState(initialEdit && canEditRole);
  const [draft, setDraft] = useState<Syllabus | null>(() =>
    syllabus ? JSON.parse(JSON.stringify(syllabus)) : null
  );

  if (!syllabus) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12">
        <button type="button" onClick={onClose} className="btn-secondary mb-4">
          <ArrowLeft className="w-3.5 h-3.5" /> Volver
        </button>
        <div className="card-surface p-8 text-sm text-slate-600">
          No se encontró el sílabo solicitado.
        </div>
      </div>
    );
  }

  const data = isEditing && draft ? draft : syllabus;
  const totalEvalPoints = data.evaluation.reduce((sum, e) => sum + Number(e.weightPoints || 0), 0);
  const totalEvalPercent = data.evaluation.reduce((sum, e) => sum + Number(e.percent || 0), 0);

  const startEdit = () => {
    setDraft(JSON.parse(JSON.stringify(syllabus)));
    setIsEditing(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setDraft(JSON.parse(JSON.stringify(syllabus)));
    setIsEditing(false);
  };

  const saveEdit = () => {
    if (!draft) return;
    const syncedBib = {
      basic: (draft.bibliographyStructured?.basic || []).map(
        (b) => `${b.author} (${b.year}). ${b.title}. ${b.editorial}.`
      ),
      complementary: (draft.bibliographyStructured?.complementary || []).map(
        (b) => `${b.author} (${b.year}). ${b.title}. ${b.editorial}.`
      ),
    };
    upsertSyllabus({
      ...draft,
      hoursTotal:
        Number(draft.hoursACD || 0) + Number(draft.hoursAPE || 0) + Number(draft.hoursAA || 0),
      bibliography: syncedBib,
    });
    setIsEditing(false);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const updateBib = (
    group: 'basic' | 'complementary',
    idx: number,
    patch: Partial<BibliographyEntry>
  ) => {
    if (!draft || !draft.bibliographyStructured) return;
    const list = [...draft.bibliographyStructured[group]];
    list[idx] = { ...list[idx], ...patch };
    setDraft({
      ...draft,
      bibliographyStructured: { ...draft.bibliographyStructured, [group]: list },
    });
  };

  const addBib = (group: 'basic' | 'complementary') => {
    if (!draft || !draft.bibliographyStructured) return;
    const entry: BibliographyEntry = {
      id: `bib-${group}-${Date.now()}`,
      author: '',
      year: '2025',
      title: '',
      editorial: '',
      format: 'Virtual',
      url: 'https://',
    };
    setDraft({
      ...draft,
      bibliographyStructured: {
        ...draft.bibliographyStructured,
        [group]: [...draft.bibliographyStructured[group], entry],
      },
    });
  };

  const removeBib = (group: 'basic' | 'complementary', idx: number) => {
    if (!draft || !draft.bibliographyStructured) return;
    setDraft({
      ...draft,
      bibliographyStructured: {
        ...draft.bibliographyStructured,
        [group]: draft.bibliographyStructured[group].filter((_, i) => i !== idx),
      },
    });
  };

  const updateCommaList = (val: string) =>
    val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  return (
    <div className="min-h-[calc(100vh-56px)] bg-white">
      {/* Sticky Compact Document Bar */}
      <div className="sticky top-14 z-20 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button type="button" onClick={onClose} className="btn-secondary shrink-0">
              <ArrowLeft className="w-3.5 h-3.5" /> Volver
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <span className="font-mono font-semibold text-[#1E3A5F]">{data.code}</span>
                <span>·</span>
                <span>Semestre {data.semester}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  {data.locked ? (
                    <>
                      <Lock className="w-3 h-3" /> Bloqueado
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3 h-3 text-emerald-700" /> Editable
                    </>
                  )}
                </span>
              </div>
              <h1 className="text-sm font-semibold text-slate-900 truncate">{data.subjectName}</h1>
            </div>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            {isEditing ? (
              <>
                <button type="button" onClick={cancelEdit} className="btn-secondary">
                  <X className="w-3.5 h-3.5" /> Cancelar
                </button>
                <button type="button" onClick={saveEdit} className="btn-primary">
                  <Save className="w-3.5 h-3.5" /> Guardar sílabo
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => notify(`PDF generado para el sílabo ${data.code} (vista simulada).`)}
                  className="btn-secondary"
                >
                  <FileDown className="w-3.5 h-3.5 text-[#1E3A5F]" /> Descargar PDF
                </button>
                {canEditRole && (
                  <button type="button" onClick={startEdit} className="btn-primary">
                    <Edit3 className="w-3.5 h-3.5" /> Editar sílabo
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Smooth-scroll anchor bar */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 pb-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {ANCHORS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => scrollToSection(a.id)}
              className="px-2.5 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-[#1E3A5F] hover:bg-slate-100 whitespace-nowrap transition-colors"
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Continuous Full-Window Document Body */}
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8 py-8 space-y-12">
        {/* Document Header */}
        <div className="border-b border-slate-200 pb-6">
          <div className="text-xs font-medium uppercase tracking-wider text-[#1E3A5F] mb-1.5">
            Universidad Central del Ecuador · Facultad de Ciencias Administrativas
          </div>
          {isEditing && draft ? (
            <input
              type="text"
              value={draft.subjectName}
              onChange={(e) => setDraft({ ...draft, subjectName: e.target.value })}
              className="w-full text-2xl font-bold text-slate-900 px-3 py-2 border border-slate-300 rounded-lg"
            />
          ) : (
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {data.subjectName}
            </h2>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
            <span>Código: <strong className="font-mono text-slate-800">{data.code}</strong></span>
            <span>Período académico: <strong className="text-slate-800">{data.period}</strong></span>
            <span>Carreras: <strong className="text-slate-800">{data.careerCodes.join(', ')}</strong></span>
            <span>Nivel / Semestre: <strong className="text-slate-800">{data.semester}</strong></span>
          </div>
        </div>

        {/* 1. Datos Informativos */}
        <section id="sec-datos" className="scroll-mt-36 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
            1. Datos informativos
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            {[
              { label: 'Facultad', value: 'Facultad de Ciencias Administrativas', editable: false },
              { label: 'Carrera(s)', value: data.careerCodes.join(' / '), editable: false },
              {
                label: 'Modalidad',
                value: data.careerCodes.some((c) => c.startsWith('D'))
                  ? 'Presencial / Distancia'
                  : 'Presencial',
                editable: false,
              },
              { label: 'Código de asignatura', value: data.code, editable: false },
              {
                label: 'Unidad de Organización Curricular',
                key: 'curricularUnit' as const,
                value: data.curricularUnit || '',
                editable: true,
              },
              {
                label: 'Campo de Formación',
                key: 'formationField' as const,
                value: data.formationField || '',
                editable: true,
              },
              {
                label: 'Semestre / Nivel',
                value: String(data.semester),
                editable: false,
              },
              {
                label: 'Período académico',
                key: 'period' as const,
                value: data.period || '2026-2027',
                editable: true,
              },
              {
                label: 'Créditos',
                key: 'credits' as const,
                value: String(data.credits),
                editable: true,
                type: 'number',
              },
            ].map((field) => (
              <div
                key={field.label}
                className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60"
              >
                <div className="text-xs text-slate-500 mb-1">{field.label}</div>
                {isEditing && draft && field.editable && field.key ? (
                  <input
                    type={field.type || 'text'}
                    value={(draft[field.key] as string | number) ?? ''}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        [field.key!]:
                          field.type === 'number' ? Number(e.target.value) : e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-sm bg-white border border-slate-300 rounded-md"
                  />
                ) : (
                  <div className="font-medium text-slate-900">{field.value}</div>
                )}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="p-3.5 rounded-lg border border-slate-200">
              <div className="text-xs text-slate-500 mb-1">Pre-requisitos</div>
              {isEditing && draft ? (
                <input
                  type="text"
                  value={draft.prerequisites}
                  onChange={(e) => setDraft({ ...draft, prerequisites: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-md"
                />
              ) : (
                <div className="text-slate-900">{data.prerequisites}</div>
              )}
            </div>
            <div className="p-3.5 rounded-lg border border-slate-200">
              <div className="text-xs text-slate-500 mb-1">Co-requisitos</div>
              {isEditing && draft ? (
                <input
                  type="text"
                  value={draft.corequisites}
                  onChange={(e) => setDraft({ ...draft, corequisites: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-sm border border-slate-300 rounded-md"
                />
              ) : (
                <div className="text-slate-900">{data.corequisites}</div>
              )}
            </div>
          </div>

          {/* Hours breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Horas ACD (Contacto docente)', key: 'hoursACD' as const, val: data.hoursACD || 0 },
              { label: 'Horas APE (Práctico-experimental)', key: 'hoursAPE' as const, val: data.hoursAPE || 0 },
              { label: 'Horas AA (Aprendizaje autónomo)', key: 'hoursAA' as const, val: data.hoursAA || 0 },
              {
                label: 'Total horas',
                key: null,
                val:
                  Number(data.hoursACD || 0) +
                  Number(data.hoursAPE || 0) +
                  Number(data.hoursAA || 0),
              },
            ].map((h) => (
              <div
                key={h.label}
                className={`p-3.5 rounded-lg border ${
                  h.key === null
                    ? 'border-[#1E3A5F]/30 bg-[#EEF3F8]/60'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="text-[11px] text-slate-600 mb-1">{h.label}</div>
                {isEditing && draft && h.key ? (
                  <input
                    type="number"
                    min={0}
                    value={draft[h.key] ?? 0}
                    onChange={(e) => setDraft({ ...draft, [h.key!]: Number(e.target.value) })}
                    className="w-full px-2 py-1 text-base font-semibold border border-slate-300 rounded-md bg-white"
                  />
                ) : (
                  <div className="text-xl font-semibold text-slate-900">{h.val} h</div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 2. Descripción, Objetivos, Contribución y Resultados */}
        <section id="sec-descripcion" className="scroll-mt-36 space-y-5">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
            2. Descripción, objetivos y resultados de aprendizaje
          </h3>

          <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs font-semibold text-[#1E3A5F] mb-1.5">Descripción de la asignatura</div>
              {isEditing && draft ? (
                <textarea
                  rows={3}
                  value={draft.description || ''}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg leading-relaxed"
                />
              ) : (
                <p className="text-slate-700 leading-relaxed">{data.description}</p>
              )}
            </div>

            <div>
              <div className="text-xs font-semibold text-[#1E3A5F] mb-1.5">Objetivo general</div>
              {isEditing && draft ? (
                <textarea
                  rows={2}
                  value={draft.generalObjective}
                  onChange={(e) => setDraft({ ...draft, generalObjective: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg leading-relaxed"
                />
              ) : (
                <p className="text-slate-700 leading-relaxed">{data.generalObjective}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <div className="text-xs font-semibold text-[#1E3A5F]">Objetivos específicos</div>
                {isEditing && draft && (
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        specificObjectives: [...(draft.specificObjectives || []), ''],
                      })
                    }
                    className="text-xs text-[#1E3A5F] hover:underline inline-flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Agregar objetivo
                  </button>
                )}
              </div>
              {isEditing && draft ? (
                <div className="space-y-2">
                  {(draft.specificObjectives || []).map((obj, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={obj}
                        onChange={(e) => {
                          const next = [...(draft.specificObjectives || [])];
                          next[idx] = e.target.value;
                          setDraft({ ...draft, specificObjectives: next });
                        }}
                        className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            specificObjectives: (draft.specificObjectives || []).filter(
                              (_, i) => i !== idx
                            ),
                          })
                        }
                        className="p-1.5 text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="list-disc list-inside space-y-1.5 text-slate-700">
                  {(data.specificObjectives || []).map((obj, i) => (
                    <li key={i}>{obj}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="text-xs font-semibold text-[#1E3A5F] mb-1.5">
                  Contribución al perfil de egreso
                </div>
                {isEditing && draft ? (
                  <textarea
                    rows={3}
                    value={draft.profileContribution || ''}
                    onChange={(e) => setDraft({ ...draft, profileContribution: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm"
                  />
                ) : (
                  <p className="text-slate-700 leading-relaxed">{data.profileContribution}</p>
                )}
              </div>
              <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                <div className="text-xs font-semibold text-[#1E3A5F] mb-1.5">
                  Resultado de aprendizaje general
                </div>
                {isEditing && draft ? (
                  <textarea
                    rows={3}
                    value={draft.generalLearningOutcome || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, generalLearningOutcome: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-sm"
                  />
                ) : (
                  <p className="text-slate-700 leading-relaxed">{data.generalLearningOutcome}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Metodologías, Recursos y los 7 Indicadores CACES */}
        <section id="sec-caces" className="scroll-mt-36 space-y-5">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
            3. Metodologías, estrategias, recursos e indicadores CACES
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            {[
              { label: 'Metodologías', key: 'methodologies' as const, val: data.methodologies || [] },
              { label: 'Estrategias', key: 'strategies' as const, val: data.strategies || [] },
              { label: 'Métodos de enseñanza', key: 'teachingMethods' as const, val: data.teachingMethods || [] },
              { label: 'Técnicas didácticas', key: 'didacticTechniques' as const, val: data.didacticTechniques || [] },
              { label: 'Recursos didácticos', key: 'resourcesList' as const, val: data.resourcesList || [] },
            ].map((item) => (
              <div key={item.key} className="p-4 rounded-lg border border-slate-200 bg-white">
                <div className="font-semibold text-slate-800 mb-2">{item.label}</div>
                {isEditing && draft ? (
                  <textarea
                    rows={3}
                    value={(draft[item.key] || []).join(', ')}
                    onChange={(e) =>
                      setDraft({ ...draft, [item.key]: updateCommaList(e.target.value) })
                    }
                    placeholder="Separar por comas..."
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs"
                  />
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {item.val.map((tag) => (
                      <span
                        key={tag}
                        className="px-2 py-1 rounded-md bg-slate-100 text-slate-700 font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 text-left">
                <tr>
                  <th className="px-4 py-3 w-12">#</th>
                  <th className="px-4 py-3">Indicador CACES</th>
                  <th className="px-4 py-3 text-center w-32">Evidencia</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(data.cacesIndicators || []).map((ind, idx) => (
                  <tr key={ind.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-2.5 text-xs font-mono text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-2.5 text-slate-800">{ind.label}</td>
                    <td className="px-4 py-2.5 text-center">
                      {isEditing && draft ? (
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...(draft.cacesIndicators || [])];
                            next[idx] = { ...next[idx], present: !next[idx].present };
                            setDraft({ ...draft, cacesIndicators: next });
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                            ind.present
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : 'bg-slate-100 border-slate-300 text-slate-600'
                          }`}
                        >
                          {ind.present ? 'SÍ' : 'NO'}
                        </button>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            ind.present
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {ind.present && <Check className="w-3 h-3" />}
                          {ind.present ? 'SÍ' : 'NO'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4. Evaluación sobre 20 puntos */}
        <section id="sec-evaluacion" className="scroll-mt-36 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
            <h3 className="text-base font-semibold text-slate-900">
              4. Sistema de evaluación (sobre 20 puntos)
            </h3>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                totalEvalPoints === 20
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              Total: {totalEvalPoints} / 20 pts ({totalEvalPercent}%)
            </span>
          </div>

          {/* Stacked visual bar */}
          <div className="space-y-2">
            <div className="w-full h-4 rounded-lg overflow-hidden flex border border-slate-200 bg-slate-100">
              {data.evaluation.map((ev, i) => {
                const widthPct = Math.max(0, (Number(ev.weightPoints) / 20) * 100);
                return (
                  <div
                    key={ev.component + i}
                    style={{ width: `${widthPct}%`, backgroundColor: EVAL_COLORS[i % EVAL_COLORS.length] }}
                    title={`${ev.component}: ${ev.weightPoints} pts (${ev.percent ?? widthPct}%)`}
                    className="h-full transition-all"
                  />
                );
              })}
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
              {data.evaluation.map((ev, i) => (
                <span key={ev.component + i} className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: EVAL_COLORS[i % EVAL_COLORS.length] }}
                    className="w-2.5 h-2.5 rounded-sm"
                  />
                  {ev.component}: <strong className="text-slate-900">{ev.weightPoints} pts</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 text-left">
                <tr>
                  <th className="px-4 py-3">Componente</th>
                  <th className="px-4 py-3">Descripción</th>
                  <th className="px-4 py-3 text-right w-24">Porcentaje</th>
                  <th className="px-4 py-3 text-right w-24">Puntaje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.evaluation.map((ev, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {isEditing && draft ? (
                        <input
                          type="text"
                          value={ev.component}
                          onChange={(e) => {
                            const next = [...draft.evaluation];
                            next[idx] = { ...next[idx], component: e.target.value };
                            setDraft({ ...draft, evaluation: next });
                          }}
                          className="w-full px-2 py-1 border border-slate-300 rounded-md text-xs"
                        />
                      ) : (
                        ev.component
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 text-xs">
                      {isEditing && draft ? (
                        <input
                          type="text"
                          value={ev.detail}
                          onChange={(e) => {
                            const next = [...draft.evaluation];
                            next[idx] = { ...next[idx], detail: e.target.value };
                            setDraft({ ...draft, evaluation: next });
                          }}
                          className="w-full px-2 py-1 border border-slate-300 rounded-md text-xs"
                        />
                      ) : (
                        ev.detail
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-slate-800">
                      {isEditing && draft ? (
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={ev.percent ?? 0}
                          onChange={(e) => {
                            const pct = Number(e.target.value);
                            const next = [...draft.evaluation];
                            next[idx] = {
                              ...next[idx],
                              percent: pct,
                              weightPoints: Math.round((pct / 100) * 20 * 10) / 10,
                            };
                            setDraft({ ...draft, evaluation: next });
                          }}
                          className="w-16 px-2 py-1 border border-slate-300 rounded-md text-xs text-right"
                        />
                      ) : (
                        `${ev.percent ?? Math.round((ev.weightPoints / 20) * 100)}%`
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-[#1E3A5F]">
                      {isEditing && draft ? (
                        <input
                          type="number"
                          min={0}
                          max={20}
                          step={0.5}
                          value={ev.weightPoints}
                          onChange={(e) => {
                            const pts = Number(e.target.value);
                            const next = [...draft.evaluation];
                            next[idx] = {
                              ...next[idx],
                              weightPoints: pts,
                              percent: Math.round((pts / 20) * 100),
                            };
                            setDraft({ ...draft, evaluation: next });
                          }}
                          className="w-16 px-2 py-1 border border-slate-300 rounded-md text-xs text-right"
                        />
                      ) : (
                        `${ev.weightPoints} pts`
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. Unidades 1–4 × 16 semanas */}
        <section id="sec-unidades" className="scroll-mt-36 space-y-6">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
            5. Unidades microcurriculares y programación semanal (Semanas 1–16)
          </h3>

          {data.units.map((unit, uIdx) => {
            const unitWeeks = data.weekMap.filter((w) => w.unitNumber === unit.number);
            return (
              <div key={unit.number} className="border border-slate-200 rounded-xl overflow-hidden">
                <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex-1 min-w-[260px]">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-[#1E3A5F]">
                        Unidad {unit.number} · Semanas {unit.weeks[0]}–{unit.weeks[unit.weeks.length - 1]}
                      </div>
                      {isEditing && draft ? (
                        <input
                          type="text"
                          value={unit.title}
                          onChange={(e) => {
                            const nextUnits = [...draft.units];
                            nextUnits[uIdx] = { ...nextUnits[uIdx], title: e.target.value };
                            setDraft({ ...draft, units: nextUnits });
                          }}
                          className="mt-1 w-full px-3 py-1.5 text-sm font-semibold border border-slate-300 rounded-md bg-white"
                        />
                      ) : (
                        <h4 className="text-base font-semibold text-slate-900 mt-0.5">{unit.title}</h4>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600">
                      <span className="px-2 py-1 rounded bg-white border border-slate-200">
                        ACD: <strong>{unit.hoursACD ?? 0} h</strong>
                      </span>
                      <span className="px-2 py-1 rounded bg-white border border-slate-200">
                        APE: <strong>{unit.hoursAPE ?? 0} h</strong>
                      </span>
                      <span className="px-2 py-1 rounded bg-white border border-slate-200">
                        AA: <strong>{unit.hoursAA ?? 0} h</strong>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="font-semibold text-slate-700">Resultado de aprendizaje: </span>
                      {isEditing && draft ? (
                        <textarea
                          rows={2}
                          value={unit.learningOutcome}
                          onChange={(e) => {
                            const nextUnits = [...draft.units];
                            nextUnits[uIdx] = { ...nextUnits[uIdx], learningOutcome: e.target.value };
                            setDraft({ ...draft, units: nextUnits });
                          }}
                          className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                        />
                      ) : (
                        <span className="text-slate-600">{unit.learningOutcome}</span>
                      )}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Habilidades blandas: </span>
                      {isEditing && draft ? (
                        <input
                          type="text"
                          value={(unit.softSkills || []).join(', ')}
                          onChange={(e) => {
                            const nextUnits = [...draft.units];
                            nextUnits[uIdx] = {
                              ...nextUnits[uIdx],
                              softSkills: updateCommaList(e.target.value),
                            };
                            setDraft({ ...draft, units: nextUnits });
                          }}
                          className="mt-1 w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                        />
                      ) : (
                        <span className="text-slate-600">
                          {(unit.softSkills || []).join(' · ')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 4 Weeks table for this Unit */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-white border-b border-slate-200 text-slate-500 font-semibold text-left">
                      <tr>
                        <th className="px-3 py-2.5 w-16">Sem.</th>
                        <th className="px-3 py-2.5 min-w-[200px]">Tema y subtemas</th>
                        <th className="px-3 py-2.5 min-w-[220px]">Actividades (ACD / APE / AA)</th>
                        <th className="px-3 py-2.5 min-w-[160px]">Recursos</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 align-top">
                      {unitWeeks.map((wk) => {
                        const wkGlobalIdx = data.weekMap.findIndex((x) => x.week === wk.week);
                        return (
                          <tr key={wk.week} className="hover:bg-slate-50/60">
                            <td className="px-3 py-3 font-mono font-semibold text-[#1E3A5F] whitespace-nowrap">
                              S{wk.week}
                            </td>
                            <td className="px-3 py-3 space-y-1.5">
                              {isEditing && draft ? (
                                <>
                                  <input
                                    type="text"
                                    value={wk.topic}
                                    onChange={(e) => {
                                      const nextWm = [...draft.weekMap];
                                      nextWm[wkGlobalIdx] = {
                                        ...nextWm[wkGlobalIdx],
                                        topic: e.target.value,
                                      };
                                      setDraft({ ...draft, weekMap: nextWm });
                                    }}
                                    className="w-full px-2 py-1 border border-slate-300 rounded font-medium"
                                  />
                                  <textarea
                                    rows={2}
                                    value={wk.subtopics.join('\n')}
                                    onChange={(e) => {
                                      const nextWm = [...draft.weekMap];
                                      nextWm[wkGlobalIdx] = {
                                        ...nextWm[wkGlobalIdx],
                                        subtopics: e.target.value.split('\n').filter(Boolean),
                                      };
                                      setDraft({ ...draft, weekMap: nextWm });
                                    }}
                                    placeholder="Un subtema por línea"
                                    className="w-full px-2 py-1 border border-slate-300 rounded"
                                  />
                                </>
                              ) : (
                                <>
                                  <div className="font-semibold text-slate-900">{wk.topic}</div>
                                  <ul className="space-y-0.5 text-slate-600 list-disc list-inside">
                                    {wk.subtopics.map((s) => (
                                      <li key={s}>{s}</li>
                                    ))}
                                  </ul>
                                </>
                              )}
                            </td>
                            <td className="px-3 py-3 space-y-1.5 text-slate-700">
                              {isEditing && draft ? (
                                <>
                                  <input
                                    type="text"
                                    value={wk.activitiesACD || ''}
                                    onChange={(e) => {
                                      const nextWm = [...draft.weekMap];
                                      nextWm[wkGlobalIdx] = {
                                        ...nextWm[wkGlobalIdx],
                                        activitiesACD: e.target.value,
                                      };
                                      setDraft({ ...draft, weekMap: nextWm });
                                    }}
                                    placeholder="ACD"
                                    className="w-full px-2 py-1 border border-slate-300 rounded"
                                  />
                                  <input
                                    type="text"
                                    value={wk.activitiesAPE || ''}
                                    onChange={(e) => {
                                      const nextWm = [...draft.weekMap];
                                      nextWm[wkGlobalIdx] = {
                                        ...nextWm[wkGlobalIdx],
                                        activitiesAPE: e.target.value,
                                      };
                                      setDraft({ ...draft, weekMap: nextWm });
                                    }}
                                    placeholder="APE"
                                    className="w-full px-2 py-1 border border-slate-300 rounded"
                                  />
                                  <input
                                    type="text"
                                    value={wk.activitiesAA || ''}
                                    onChange={(e) => {
                                      const nextWm = [...draft.weekMap];
                                      nextWm[wkGlobalIdx] = {
                                        ...nextWm[wkGlobalIdx],
                                        activitiesAA: e.target.value,
                                      };
                                      setDraft({ ...draft, weekMap: nextWm });
                                    }}
                                    placeholder="AA"
                                    className="w-full px-2 py-1 border border-slate-300 rounded"
                                  />
                                </>
                              ) : (
                                <>
                                  <div>
                                    <span className="font-semibold text-slate-900">ACD:</span>{' '}
                                    {wk.activitiesACD}
                                  </div>
                                  <div>
                                    <span className="font-semibold text-slate-900">APE:</span>{' '}
                                    {wk.activitiesAPE}
                                  </div>
                                  <div>
                                    <span className="font-semibold text-slate-900">AA:</span>{' '}
                                    {wk.activitiesAA}
                                  </div>
                                </>
                              )}
                            </td>
                            <td className="px-3 py-3 text-slate-600">
                              {isEditing && draft ? (
                                <textarea
                                  rows={3}
                                  value={wk.resources || ''}
                                  onChange={(e) => {
                                    const nextWm = [...draft.weekMap];
                                    nextWm[wkGlobalIdx] = {
                                      ...nextWm[wkGlobalIdx],
                                      resources: e.target.value,
                                    };
                                    setDraft({ ...draft, weekMap: nextWm });
                                  }}
                                  className="w-full px-2 py-1 border border-slate-300 rounded"
                                />
                              ) : (
                                wk.resources
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </section>

        {/* 6. Bibliografía (Física y Virtual con enlaces clicables) */}
        <section id="sec-bibliografia" className="scroll-mt-36 space-y-6">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
            6. Bibliografía básica y complementaria
          </h3>

          {(['basic', 'complementary'] as const).map((group) => {
            const entries = data.bibliographyStructured?.[group] || [];
            return (
              <div key={group} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-800">
                    {group === 'basic' ? 'Bibliografía básica' : 'Bibliografía complementaria'}
                  </h4>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => addBib(group)}
                      className="text-xs font-medium text-[#1E3A5F] hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Agregar referencia
                    </button>
                  )}
                </div>

                <div className="border border-slate-200 rounded-xl divide-y divide-slate-200 bg-white">
                  {entries.map((b, idx) => (
                    <div key={b.id} className="p-4">
                      {isEditing ? (
                        <div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5 text-xs">
                          <input
                            placeholder="Autor"
                            value={b.author}
                            onChange={(e) => updateBib(group, idx, { author: e.target.value })}
                            className="sm:col-span-2 px-2.5 py-1.5 border border-slate-300 rounded-md"
                          />
                          <input
                            placeholder="Año"
                            value={b.year}
                            onChange={(e) => updateBib(group, idx, { year: e.target.value })}
                            className="px-2.5 py-1.5 border border-slate-300 rounded-md"
                          />
                          <input
                            placeholder="Editorial"
                            value={b.editorial}
                            onChange={(e) => updateBib(group, idx, { editorial: e.target.value })}
                            className="sm:col-span-2 px-2.5 py-1.5 border border-slate-300 rounded-md"
                          />
                          <select
                            value={b.format}
                            onChange={(e) =>
                              updateBib(group, idx, {
                                format: e.target.value as 'Física' | 'Virtual',
                              })
                            }
                            className="px-2 py-1.5 border border-slate-300 rounded-md bg-white"
                          >
                            <option value="Física">Física</option>
                            <option value="Virtual">Virtual</option>
                          </select>
                          <input
                            placeholder="Título de la obra"
                            value={b.title}
                            onChange={(e) => updateBib(group, idx, { title: e.target.value })}
                            className="sm:col-span-3 px-2.5 py-1.5 border border-slate-300 rounded-md"
                          />
                          <input
                            placeholder="URL (opcional)"
                            value={b.url || ''}
                            onChange={(e) => updateBib(group, idx, { url: e.target.value })}
                            className="sm:col-span-2 px-2.5 py-1.5 border border-slate-300 rounded-md"
                          />
                          <button
                            type="button"
                            onClick={() => removeBib(group, idx)}
                            className="px-2 py-1.5 text-red-600 hover:bg-red-50 rounded-md inline-flex items-center justify-center"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-start justify-between gap-3 text-sm">
                          <div className="space-y-0.5">
                            <div className="text-slate-900">
                              <span className="font-medium">{b.author}</span> ({b.year}).{' '}
                              <em>{b.title}</em>. {b.editorial}.
                            </div>
                            <div className="text-xs text-slate-500">Soporte: {b.format}</div>
                          </div>
                          {b.url && (
                            <a
                              href={b.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A5F] hover:underline shrink-0"
                            >
                              Consultar enlace <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>

        {/* 7. Normativa interna UCE-FCA */}
        <section id="sec-normativa" className="scroll-mt-36 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
            7. Normativa interna UCE-FCA
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {[
              { key: 'etica' as const, label: 'Ética académica e integridad' },
              { key: 'becas' as const, label: 'Becas y ayudas económicas' },
              {
                key: 'violenciaGenero' as const,
                label: 'Protocolo de Violencia Sexual y de Género',
              },
              { key: 'seguroEstudiantil' as const, label: 'Seguro estudiantil' },
            ].map((item) => (
              <div key={item.key} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60">
                <div className="font-semibold text-slate-900 mb-1.5">{item.label}</div>
                {isEditing && draft && draft.normative ? (
                  <textarea
                    rows={3}
                    value={draft.normative[item.key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        normative: { ...draft.normative!, [item.key]: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md bg-white text-xs"
                  />
                ) : (
                  <p className="text-slate-600 leading-relaxed">{data.normative?.[item.key]}</p>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 8. Firmas y estado */}
        <section id="sec-firmas" className="scroll-mt-36 space-y-4 pb-8">
          <h3 className="text-base font-semibold text-slate-900 border-b border-slate-200 pb-2">
            8. Firmas y aprobación
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            {[
              { key: 'elaboratedBy' as const, label: 'Elaborado por' },
              { key: 'reviewedBy' as const, label: 'Revisado por' },
              { key: 'approvedBy' as const, label: 'Aprobado por (Dirección / Consejo)' },
            ].map((sig) => (
              <div key={sig.key} className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="text-slate-500">{sig.label}</div>
                <div className="h-10 border-b border-dashed border-slate-300" />
                {isEditing && draft && draft.signatures ? (
                  <input
                    type="text"
                    value={draft.signatures[sig.key]}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        signatures: { ...draft.signatures!, [sig.key]: e.target.value },
                      })
                    }
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-md text-xs font-medium"
                  />
                ) : (
                  <div className="font-semibold text-slate-900">{data.signatures?.[sig.key]}</div>
                )}
              </div>
            ))}
          </div>
          <div className="text-xs text-slate-500">
            Fecha de aprobación:{' '}
            {isEditing && draft && draft.signatures ? (
              <input
                type="date"
                value={draft.signatures.approvalDate}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    signatures: { ...draft.signatures!, approvalDate: e.target.value },
                  })
                }
                className="ml-2 px-2 py-1 border border-slate-300 rounded-md text-xs"
              />
            ) : (
              <strong className="text-slate-800">{data.signatures?.approvalDate}</strong>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

