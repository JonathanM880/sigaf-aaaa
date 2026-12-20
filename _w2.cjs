const fs=require('fs');
const p='C:/Users/user/Downloads/sigaf beta 1/src/components/MonthlyPlanTable.tsx';
let s = fs.readFileSync(p,'utf8');
s += `
              {visibleGroups.map((group) => {
                const groupRows = activeRows.filter((r) => getWeekGroupForDate(r.date).id === group.id);
                const total = Math.round(groupRows.filter(r=>!r.isHoliday).reduce((sum,r)=>sum+(Number(r.hours)||0),0)*10)/10;
                const diff = Math.round((total - (group.isPrelectivo ? 0 : expectedWeekly)) * 10) / 10;
                const collapsed = !!collapsedWeeks[group.id];
                const control = getWeeklyControlLabel(group.isPrelectivo, total, group.isPrelectivo ? 0 : expectedWeekly);

                return (
                  <React.Fragment key={group.id}>
                    <tr className="bg-[#EEF3F8] border-y border-[#C6D4E3]">
                      <td colSpan={19} className="p-0">
                        <button type="button" onClick={() => toggleCollapse(group.id)} className="w-full flex items-center justify-between gap-3 px-3 py-2 text-left hover:bg-[#E6EEF7] transition-colors">
                          <span className="flex items-center gap-2 text-xs font-semibold text-[#1E3A5F]">
                            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            {group.label}
                            <span className="font-normal text-[#4B5563]">· {groupRows.length} filas · {formatOneDecimal(total)} h</span>
                          </span>
                          <span className={\`text-[11px] font-medium \${control.tone==='ok'?'text-emerald-700':control.tone==='warn'?'text-amber-800':'text-[#4B5563]'}\`}>{control.text}</span>
                        </button>
                      </td>
                    </tr>

                    {!collapsed && groupRows.map((row) => {
                      const isHoliday = !!row.isHoliday || row.activityCode === '6.1';
                      const isPlaceholder = !!row.isPrelectivoPlaceholder && !row.activityCode && !isHoliday;
                      const isCourseActive = !isHoliday && !isPlaceholder && activityRequiresCourse(row.activityCode);
                      const solidBg = isHoliday ? '#FEE2E2' : isPlaceholder ? '#F9FAFB' : '#FFFFFF';
                      const compOptions = group.isPrelectivo ? COMPONENTS.filter(c => c.code !== '1') : COMPONENTS;
                      const actOptions = row.componentCode ? getActivitiesByComponent(row.componentCode) : [];
                      const syllabus = state.syllabi.find((s) => s.code === row.syllabusCode);
                      const careerParallels = state.parallels.filter((p) => !row.careerCode || p.careerCode === row.careerCode);
                      const selectedUnitObjs = syllabus ? syllabus.units.filter((u) => row.selectedUnits.includes(u.number)) : [];
                      const topicOptions = selectedUnitObjs.flatMap((u) => u.topics.map((t) => t.code + ' ' + t.title));
                      const subtopicOptions = selectedUnitObjs.flatMap((u) => u.topics.flatMap((t) => t.subtopics));
                      const suggestedSoftSkills = selectedUnitObjs.flatMap((u) => u.softSkills || []).filter((v,i,a)=>a.indexOf(v)===i);
                      const disabledCell = !isCourseActive ? 'bg-[#F3F4F6] text-[#9CA3AF]' : '';

                      if (isHoliday) {
                        return (
                          <tr key={row.id} style={{ backgroundColor: '#FEE2E2' }}>
                            <td style={{ left: STICKY.semana, backgroundColor: '#FEE2E2' }} className="sticky z-10 px-2.5 py-2.5 border-b border-r border-[#FCA5A5] font-medium text-[#991B1B] whitespace-nowrap">
                              <div className="font-semibold">{group.shortLabel}</div>
                              <div className="text-[10px] opacity-80">{group.id === 'previa' ? (row.date <= '2026-10-03' ? '01–03 oct' : '05–10 oct') : group.label.match(/\\((.*)\\)/)?.[1]}</div>
                            </td>
                            <td style={{ left: STICKY.fecha, backgroundColor: '#FEE2E2' }} className="sticky z-10 px-2.5 py-2.5 border-b border-r border-[#FCA5A5] font-semibold text-[#991B1B] whitespace-nowrap">{row.dayLabel}</td>
                            <td style={{ left: STICKY.horario, backgroundColor: '#FEE2E2' }} className="sticky z-10 px-2.5 py-2.5 border-b border-r border-[#FCA5A5] text-center text-[#991B1B]">—</td>
                            <td style={{ left: STICKY.hrs, backgroundColor: '#FEE2E2' }} className="sticky z-10 px-2 py-2.5 border-b border-r border-[#FCA5A5] text-center font-mono font-semibold text-[#991B1B]">0:00</td>
                            <td colSpan={15} className="px-3 py-2.5 border-b border-[#FCA5A5] font-semibold text-[#991B1B]">
                              FERIADO: {row.holidayLabel || 'Independencia de Guayaquil'} — Día no laborable (sin penalización en el control de horas)
                            </td>
                          </tr>
                        );
                      }

                      if (isPlaceholder) {
                        return (
                          <tr key={row.id} style={{ backgroundColor: '#F9FAFB' }}>
                            <td style={{ left: STICKY.semana, backgroundColor: '#F9FAFB' }} className="sticky z-10 px-2.5 py-2 border-b border-r border-[#E5E7EB]">
                              <div className="font-semibold text-[#4B5563]">{group.shortLabel}</div>
                              <div className="text-[10px] text-[#6B7280]">{row.date <= '2026-10-03' ? '01–03 oct' : '05–10 oct'}</div>
                            </td>
                            <td style={{ left: STICKY.fecha, backgroundColor: '#F9FAFB' }} className="sticky z-10 px-2.5 py-2 border-b border-r border-[#E5E7EB] font-medium text-[#374151] whitespace-nowrap">{row.dayLabel}</td>
                            <td style={{ left: STICKY.horario, backgroundColor: '#F9FAFB' }} className="sticky z-10 px-2.5 py-2 border-b border-r border-[#E5E7EB] text-center text-[#6B7280]">—</td>
                            <td style={{ left: STICKY.hrs, backgroundColor: '#F9FAFB' }} className="sticky z-10 px-2 py-2 border-b border-r border-[#D1D5DB] text-center font-mono text-[#4B5563]">0:00</td>
                            <td colSpan={15} className="px-3 py-2 border-b border-[#E5E7EB] text-[#6B7280]">
                              <div className="flex items-center gap-3">
                                <span>Día pre-lectivo — Sin actividad registrada (0:00 h)</span>
                                {!readOnly && (
                                  <button type="button" onClick={() => handleActivatePrelectivoRow(row)} className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#D1D5DB] bg-white text-[11px] font-medium text-[#1E3A5F] hover:bg-[#EEF3F8]">
                                    <Plus className="w-3 h-3" /> Registrar actividad (comp. 2–7)
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      }

                      const rowLabel = group.shortLabel;
                      const rowRange = group.id === 'previa' ? (row.date <= '2026-10-03' ? '01–03 oct' : '05–10 oct') : (group.label.match(/\\((.*)\\)/)?.[1] || '');
                      return (
                        <tr key={row.id} style={{ backgroundColor: solidBg }} className="align-top hover:bg-[#F9FAFB]">
                          <td style={{ left: STICKY.semana, backgroundColor: solidBg }} className="sticky z-10 px-2.5 py-2.5 border-b border-r border-[#E5E7EB]">
                            <div className="font-semibold text-[#111827] whitespace-nowrap">{rowLabel}</div>
                            <div className="text-[10px] text-[#6B7280] whitespace-nowrap">{rowRange}</div>
                          </td>
                          <td style={{ left: STICKY.fecha, backgroundColor: solidBg }} className="sticky z-10 px-2 py-2.5 border-b border-r border-[#E5E7EB]">
                            <select disabled={readOnly} value={row.date} onChange={(e) => handleDateChange(row, e.target.value)} className="w-full pl-1.5 pr-6 py-1.5 text-[11px] font-medium border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6] disabled:text-[#6B7280]">
                              {OCTOBER_DATES.map((d) => <option key={d.iso} value={d.iso}>{d.label}</option>)}
                            </select>
                          </td>
                          <td style={{ left: STICKY.horario, backgroundColor: solidBg }} className="sticky z-10 px-2 py-2.5 border-b border-r border-[#E5E7EB]">
                            <div className="flex items-center gap-1">
                              <select disabled={readOnly} aria-label="Hora inicio" value={row.startTime || '07:00'} onChange={(e) => handleTimeChange(row, 'startTime', e.target.value)} className="w-full pl-1 pr-4 py-1.5 font-mono text-[11px] border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6]">
                                {START_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                              </select>
                              <span className="text-[#9CA3AF]">–</span>
                              <select disabled={readOnly} aria-label="Hora fin" value={row.endTime || '08:00'} onChange={(e) => handleTimeChange(row, 'endTime', e.target.value)} className="w-full pl-1 pr-4 py-1.5 font-mono text-[11px] border border-[#D1D5DB] rounded-md bg-white text-[#111827] disabled:bg-[#F3F4F6]">
                                {END_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                              </select>
                            </div>
                          </td>
                          <td style={{ left: STICKY.hrs, backgroundColor: solidBg }} className="sticky z-10 px-2 py-2.5 border-b border-r border-[#D1D5DB] text-center font-mono font-semibold text-[#111827]">{formatHoursDecimal(row.hours)}</td>
`;
fs.writeFileSync(p,s,'utf8'); console.log('part2 ok');
