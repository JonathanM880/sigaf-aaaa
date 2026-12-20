const fs=require('fs');
const p='C:/Users/user/Downloads/sigaf beta 1/src/components/MonthlyPlanTable.tsx';
let s = fs.readFileSync(p,'utf8');
s += `
                          {/* Componente */}
                          <td className="px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[190px]">
                            <select disabled={readOnly} value={row.componentCode} onChange={(e) => handleComponentChange(row, e.target.value)} className="w-full px-2 py-1.5 text-[11px] border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6]">
                              <option value="">— Seleccionar —</option>
                              {compOptions.map((c) => <option key={c.code} value={c.code}>{c.code}. {c.shortLabel}</option>)}
                            </select>
                            {row.isPrelectivoPlaceholder === false && group.isPrelectivo && !readOnly && (
                              <button type="button" onClick={() => handleClearPrelectivoRow(row)} className="mt-1 text-[10px] text-[#6B7280] hover:text-[#1E3A5F] underline">Volver a 0:00</button>
                            )}
                          </td>

                          {/* Actividad */}
                          <td className="px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[210px]">
                            <select disabled={readOnly || !row.componentCode} value={row.activityCode} onChange={(e) => handleActivityChange(row, e.target.value)} className="w-full px-2 py-1.5 text-[11px] border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6]">
                              <option value="">—</option>
                              {actOptions.map((a) => <option key={a.code} value={a.code}>{a.code} {a.label}</option>)}
                            </select>
                          </td>

                          {/* Carrera */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[110px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <select disabled={readOnly} value={row.careerCode} onChange={(e) => { const next = e.target.value as CareerCode; const first = state.parallels.find((p) => p.careerCode === next); if (first) handleParallelChange(row, first.id); else patchRow(row.id, { careerCode: next }); }} className="w-full px-2 py-1.5 text-[11px] border border-[#D1D5DB] rounded-md bg-white">
                                <option value="">—</option>
                                {(['AE','DAE','AP','DAP','CA','DCA'] as CareerCode[]).map((c) => <option key={c} value={c}>{c}</option>)}
                              </select>
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Modalidad */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[90px] \${disabledCell}\`}>
                            {isCourseActive ? <div className="px-1 py-1.5 text-[11px] text-[#111827]">{row.modality || '—'}</div> : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Asignatura */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[220px] \${disabledCell}\`}>
                            {isCourseActive ? <div className="px-1 py-1.5 text-[11px] text-[#111827] leading-snug">{row.subjectName || <span className="text-[#9CA3AF]">—</span>}</div> : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Paralelo */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[110px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <select disabled={readOnly} value={row.parallelId} onChange={(e) => handleParallelChange(row, e.target.value)} className="w-full px-2 py-1.5 text-[11px] border border-[#D1D5DB] rounded-md bg-white">
                                <option value="">—</option>
                                {careerParallels.map((p) => <option key={p.id} value={p.id}>{p.id}</option>)}
                              </select>
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Unidad / Sílabo */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[170px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <div className="space-y-1.5">
                                <MultiSelectPopover disabled={readOnly || !syllabus} options={(syllabus?.units || []).map((u) => \`Unidad \${u.number}\`)} selected={row.selectedUnits.map((n) => \`Unidad \${n}\`)} onChange={(labels) => handleUnitsChange(row, labels)} placeholder="Elegir unidad(es)" />
                                <div className="flex items-center justify-between gap-2">
                                  <span className={\`inline-flex items-center px-1.5 py-0.5 rounded border text-[10px] font-medium \${row.unitAdjusted ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#6B7280]'}\`}>{row.unitAdjusted ? 'Ajustado' : 'Auto'}</span>
                                  {row.unitAdjusted && !readOnly && <button type="button" onClick={() => handleRestoreSuggestedUnit(row)} className="inline-flex items-center gap-1 text-[10px] font-medium text-[#1E3A5F] hover:underline"><RotateCcw className="w-3 h-3" /> Restaurar</button>}
                                </div>
                              </div>
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Tema / Capítulo (editable) */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[240px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <TopicCombobox value={row.topics[0] || ''} options={topicOptions} disabled={readOnly} onChange={(val) => patchRow(row.id, { topics: val ? [val] : [] })} />
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Contenido por Semana */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[240px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <MultiSelectPopover disabled={readOnly} options={subtopicOptions} selected={row.weeklyContent} onChange={(next) => patchRow(row.id, { weeklyContent: next })} allowCustom customPlaceholder="Agregar contenido..." placeholder="Elegir subtemas" />
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Resultado de Aprendizaje */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[260px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <AutoGrowTextarea disabled={readOnly} value={row.learningOutcome} onChange={(val) => patchRow(row.id, { learningOutcome: val })} placeholder="Resultado de aprendizaje..." />
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Métodos de Enseñanza */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[210px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <MultiSelectPopover disabled={readOnly} options={TEACHING_METHODS} selected={row.teachingMethods} onChange={(next) => patchRow(row.id, { teachingMethods: next })} placeholder="Seleccionar..." />
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Habilidades Blandas */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[200px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <div className="space-y-1">
                                <MultiSelectPopover disabled={readOnly} options={SOFT_SKILLS} selected={row.softSkills} onChange={(next) => patchRow(row.id, { softSkills: next })} placeholder="Seleccionar..." />
                                {suggestedSoftSkills.length > 0 && row.softSkills.length === 0 && (
                                  <div className="text-[10px] text-[#6B7280]">Sugeridas: {suggestedSoftSkills.slice(0,3).join(', ')}</div>
                                )}
                              </div>
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Técnica Didáctica */}
                          <td className={\`px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[200px] \${disabledCell}\`}>
                            {isCourseActive ? (
                              <MultiSelectPopover disabled={readOnly} options={DIDACTIC_TECHNIQUES} selected={row.didacticTechniques} onChange={(next) => patchRow(row.id, { didacticTechniques: next })} placeholder="Seleccionar..." />
                            ) : <div className="py-2 text-center text-[#9CA3AF]">—</div>}
                          </td>

                          {/* Observaciones */}
                          <td className="px-2.5 py-2.5 border-b border-r border-[#E5E7EB] min-w-[220px]">
                            <select disabled={readOnly} value={row.observations} onChange={(e) => patchRow(row.id, { observations: e.target.value })} className="w-full px-2 py-1.5 text-[11px] border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6]">
                              <option value="">— Seleccionar —</option>
                              {OBSERVATION_PRESETS.map((o) => <option key={o} value={o}>{o}</option>)}
                            </select>
                            {row.observations === 'Otra actividad académica' && (
                              <input type="text" disabled={readOnly} value={row.observationDetail || ''} onChange={(e)=>patchRow(row.id,{observationDetail: e.target.value})} placeholder="Detalle (opcional)" className="mt-1.5 w-full px-2 py-1.5 text-[11px] border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6]" />
                            )}
                            {row.activityCode === '5.1' && (
                              <input type="text" disabled={readOnly} value={row.licenseReason || ''} onChange={(e)=>patchRow(row.id,{licenseReason: e.target.value})} placeholder="Motivo / respaldo (opcional)" className="mt-1.5 w-full px-2 py-1.5 text-[11px] border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6]" />
                            )}
                          </td>

                          {/* Enlace / Evidencia */}
                          <td className="px-2.5 py-2.5 border-b border-[#E5E7EB] min-w-[220px]">
                            <input type="url" disabled={readOnly} value={row.evidenceUrl || ''} onChange={(e) => patchRow(row.id, { evidenceUrl: e.target.value })} placeholder="https://..." className="w-full px-2 py-1.5 text-[11px] border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6]" />
                            {row.evidenceUrl && (
                              <a href={row.evidenceUrl} target="_blank" rel="noreferrer" className="mt-1 inline-block text-[10px] text-[#1E3A5F] underline">Abrir enlace</a>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {!collapsed && (
                      <tr className="bg-[#F3F4F6] border-b border-[#D1D5DB]">
                        <td style={{ left: STICKY.semana, backgroundColor: '#F3F4F6' }} className="sticky z-10 px-2.5 py-2 border-r border-[#E5E7EB] text-[11px] font-semibold text-[#374151] whitespace-nowrap">TOTAL</td>
                        <td style={{ left: STICKY.fecha, backgroundColor: '#F3F4F6' }} className="sticky z-10 px-2.5 py-2 border-r border-[#E5E7EB] text-[11px] text-[#4B5563] whitespace-nowrap" colSpan={2}>{group.label}</td>
                        <td style={{ left: STICKY.hrs, backgroundColor: '#F3F4F6' }} className="sticky z-10 px-2 py-2 border-r border-[#D1D5DB] text-center font-mono font-bold text-[#111827]">{formatHoursDecimal(total)}</td>
                        <td colSpan={15} className="px-3 py-2 text-[11px]">
                          <span className="font-semibold text-[#111827]">TOTAL HORAS {group.shortLabel.toUpperCase()}{group.isPrelectivo ? ' (antes del 12/10): ' : ': '}</span>
                          <span className="font-mono font-semibold text-[#111827]">{formatHoursDecimal(total)}</span>
                          <span className="ml-2 text-[#4B5563]">— {control.text}</span>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Compact Summary */}
      <div className="card-surface p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex-1 space-y-2.5">
          <div className="text-xs font-semibold text-[#374151]">Resumen de horas por componente (1–7) — Octubre 2026</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
            {COMPONENTS.map((c) => (
              <div key={c.code} className="px-3 py-2 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB]">
                <div className="text-[11px] text-[#6B7280] truncate">{c.shortLabel}</div>
                <div className="text-sm font-semibold text-[#111827] mt-0.5">{formatOneDecimal(hoursByComponent[c.code] || 0)} h</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap lg:flex-col items-end justify-between gap-3 shrink-0 lg:border-l lg:border-[#E5E7EB] lg:pl-5">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-[#4B5563]">Total octubre:</span>
            <span className="font-mono font-semibold text-[#111827] text-base">{formatOneDecimal(totalOctHours)} h</span>
            <span className="text-[#D1D5DB]">/</span>
            <span className="text-[#4B5563]">Esperadas:</span>
            <span className="font-mono font-semibold text-[#111827] text-base">{formatOneDecimal(expectedMonthly)} h</span>
          </div>
          <div className={\`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-semibold \${isMonthBalanced ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : diffMonthly < 0 ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-red-50 text-red-800 border-red-200'}\`}>
            {isMonthBalanced ? <><CheckCircle2 className="w-3.5 h-3.5" /> CUADRA ({formatOneDecimal(diffMonthly)} h)</> : diffMonthly < 0 ? <><AlertTriangle className="w-3.5 h-3.5" /> Faltan {formatOneDecimal(Math.abs(diffMonthly))} h</> : <><AlertTriangle className="w-3.5 h-3.5" /> Sobran {formatOneDecimal(diffMonthly)} h</>}
          </div>
        </div>
      </div>

      <ExportReportModal payload={exportPayload} onClose={() => setExportPayload(null)} />
    </div>
  );
};
`;
fs.writeFileSync(p,s,'utf8');
console.log('part3 ok');
