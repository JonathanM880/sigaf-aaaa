import React, { useMemo, useRef } from 'react';
import { FileSpreadsheet, Printer, X } from 'lucide-react';
import {
  ACTIVITIES,
  COMPONENTS,
  OCTOBER_WEEK_COLUMNS,
  formatHoursDecimal,
  formatHoursHHMM,
  getOctoberWeekGroup,
} from '../data/catalogs';
import { PlanningRow, User } from '../types';
import {
  buildMatrixCSVRows,
  computeTeacherMatrix,
  downloadCSV,
  formatPctES,
  printHtmlReport,
} from '../utils/exportUtils';

interface TeacherReportModalProps {
  mode: 'mensual' | 'consolidado';
  docente: User;
  period: string;
  rows: PlanningRow[];
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const WEEK_GROUPS = [
  { key: 'previa', title: 'SEM. PREVIA · 01/10 – 10/10/2026 (Antes de clases · sin exigencia)' },
  { key: 'w1', title: 'SEMANA 1 · 12/10 – 17/10/2026 · S1 del sílabo' },
  { key: 'w2', title: 'SEMANA 2 · 19/10 – 24/10/2026 · S2 del sílabo' },
  { key: 'w3', title: 'SEMANA 3 · 26/10 – 31/10/2026 · S3 del sílabo' },
] as const;

export const TeacherReportPreviewModal: React.FC<TeacherReportModalProps> = ({
  mode,
  docente,
  period,
  rows,
  onClose,
  onNotify,
}) => {
  const printableRef = useRef<HTMLDivElement>(null);
  const weeklyHours = docente.weeklyHours ?? 40;
  const matrix = useMemo(() => computeTeacherMatrix(rows, weeklyHours), [rows, weeklyHours]);

  const sortedRows = useMemo(
    () =>
      [...rows].sort((a, b) =>
        a.date !== b.date ? a.date.localeCompare(b.date) : (a.startTime || '00:00').localeCompare(b.startTime || '00:00')
      ),
    [rows]
  );

  const handlePrint = () => {
    const html = printableRef.current?.innerHTML || '';
    const title =
      mode === 'mensual'
        ? `DAC-AC-F2-003_Mensual_Octubre_${docente.cedula}`
        : `DAC-AC-F2-003_Consolidado_${period}_${docente.cedula}`;
    printHtmlReport(title, html);
    onNotify(
      mode === 'mensual'
        ? 'Vista imprimible de PDF Mensual generada.'
        : 'Vista imprimible de PDF Consolidado generada.'
    );
  };

  const handleDownloadCSV = () => {
    const safeName = docente.cedula;
    if (mode === 'mensual') {
      const matrixCSV = buildMatrixCSVRows(matrix);
      downloadCSV(`Resumen_Mensual_Octubre_2026_${safeName}.csv`, matrixCSV.headers, matrixCSV.rows);
      onNotify('CSV mensual descargado.');
    } else {
      const headers = [
        'COMPONENTE',
        'ACTIVIDAD',
        'OCTUBRE 2026 (h)',
        'NOVIEMBRE 2026',
        'DICIEMBRE 2026',
        'ENERO 2027',
        'FEBRERO 2027',
        'ACUMULADO (h)',
      ];
      const csvRows: (string | number)[][] = matrix.rows.map((r) => [
        r.isTotalRow ? r.componentLabel : '',
        r.activityLabel,
        formatHoursDecimal(r.values.total),
        'Pendiente',
        'Pendiente',
        'Pendiente',
        'Pendiente',
        formatHoursDecimal(r.values.total),
      ]);
      csvRows.push([
        'TOTAL HORAS ACUMULADAS',
        '',
        formatHoursDecimal(matrix.registeredTotal),
        '—',
        '—',
        '—',
        '—',
        formatHoursDecimal(matrix.registeredTotal),
      ]);
      downloadCSV(`Consolidado_${period}_${safeName}.csv`, headers, csvRows);
      onNotify('CSV consolidado descargado.');
    }
  };

  const complianceColor =
    matrix.compliancePct >= 100
      ? 'text-emerald-700'
      : matrix.compliancePct >= 90
      ? 'text-amber-700'
      : 'text-red-700';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] bg-white rounded-xl border border-[#E5E7EB] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Toolbar */}
        <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">
              Vista previa —{' '}
              {mode === 'mensual'
                ? 'PDF Mensual (Octubre 2026 · Formato DAC-AC-F2-003)'
                : `PDF Consolidado Acumulado (Período ${period})`}
            </h3>
            <p className="text-[11px] text-[#6B7280] mt-0.5">
              {docente.fullName} · C.C. {docente.cedula} · Datos calculados en vivo
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleDownloadCSV} className="btn-secondary h-8 px-3">
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F766E]" />
              Descargar CSV
            </button>
            <button type="button" onClick={handlePrint} className="btn-primary h-8 px-3.5">
              <Printer className="w-3.5 h-3.5" />
              Imprimir / Guardar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#E5E7EB]/60"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          <div ref={printableRef} className="space-y-5 text-xs text-[#111827]">
            {/* Institutional Header */}
            <div className="header-box border border-[#E5E7EB] rounded-lg p-4 bg-[#F9FAFB] space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E5E7EB] pb-2.5">
                <div>
                  <div className="text-sm font-bold text-[#1E3A5F]">
                    Universidad Central del Ecuador — Facultad de Ciencias Administrativas
                  </div>
                  <div className="text-[11px] text-[#4B5563] mt-0.5">
                    {mode === 'mensual'
                      ? 'Reporte Mensual de Planificación y Cumplimiento Docente · Formato DAC-AC-F2-003'
                      : 'Reporte Consolidado Acumulado de Actividades Docentes · Período 2026-2027'}
                  </div>
                </div>
                <div className="text-right text-[11px] text-[#4B5563]">
                  <div>Período: <strong className="text-[#111827]">{period}</strong></div>
                  <div>{mode === 'mensual' ? 'Mes: Octubre 2026' : 'Corte: Octubre 2026'}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1.5 text-[11px]">
                <div><span className="text-[#6B7280]">No. C.C.:</span> <strong className="font-mono">{docente.cedula}</strong></div>
                <div><span className="text-[#6B7280]">Apellidos y Nombres:</span> <strong>{docente.fullName}</strong></div>
                <div><span className="text-[#6B7280]">Modalidad contratación:</span> <strong>{docente.contractModality || 'Nombramiento'}</strong></div>
                <div><span className="text-[#6B7280]">Dedicación:</span> <strong>{docente.dedication || 'TC'} · {weeklyHours} h/sem</strong></div>
                <div className="col-span-2">
                  <span className="text-[#6B7280]">Categoría:</span> <strong>{docente.category || 'Titular'}</strong>
                  {docente.regime && <span className="text-[#6B7280]"> ({docente.regime})</span>}
                </div>
              </div>
            </div>

            {mode === 'mensual' ? (
              <>
                {/* 7-Component Matrix */}
                <div>
                  <h4 className="text-xs font-semibold text-[#1E3A5F] mb-1.5">
                    1. Resumen de Actividades – Mes de Octubre (horas por semana y total del mes)
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-[#D1D5DB] text-[11px]">
                      <thead>
                        <tr className="navy bg-[#1E3A5F] text-white">
                          <th className="px-2 py-1.5 border border-[#1E3A5F] text-left">COMPONENTE</th>
                          <th className="px-2 py-1.5 border border-[#1E3A5F] text-left">ACTIVIDAD</th>
                          {OCTOBER_WEEK_COLUMNS.map((w) => (
                            <th key={w.key} className="px-2 py-1.5 border border-[#1E3A5F] text-center whitespace-nowrap">
                              {w.label}<br />
                              <span className="font-normal text-[10px] opacity-90">{w.desde}–{w.hasta}</span>
                            </th>
                          ))}
                          <th className="px-2 py-1.5 border border-[#1E3A5F] text-right whitespace-nowrap">TOTAL MES</th>
                        </tr>
                      </thead>
                      <tbody>
                        {matrix.rows.map((r, i) => (
                          <tr
                            key={`${r.componentCode}-${r.activityCode}-${i}`}
                            className={r.isTotalRow ? 'total-row bg-[#F3F4F6] font-semibold' : ''}
                          >
                            <td className="px-2 py-1 border border-[#D1D5DB] whitespace-nowrap">
                              {r.isTotalRow ? r.componentLabel : ''}
                            </td>
                            <td className="px-2 py-1 border border-[#D1D5DB]">{r.activityLabel}</td>
                            <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(r.values.prev1)}</td>
                            <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(r.values.prev2)}</td>
                            <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(r.values.w1)}</td>
                            <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(r.values.w2)}</td>
                            <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(r.values.w3)}</td>
                            <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono font-semibold">{formatHoursDecimal(r.values.total)}</td>
                          </tr>
                        ))}
                        <tr className="total-row bg-[#E5E7EB]/70 font-semibold">
                          <td colSpan={2} className="px-2 py-1.5 border border-[#D1D5DB]">TOTAL DE HORAS</td>
                          <td className="num px-2 py-1.5 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(matrix.weekTotals.prev1)}</td>
                          <td className="num px-2 py-1.5 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(matrix.weekTotals.prev2)}</td>
                          <td className="num px-2 py-1.5 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(matrix.weekTotals.w1)}</td>
                          <td className="num px-2 py-1.5 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(matrix.weekTotals.w2)}</td>
                          <td className="num px-2 py-1.5 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(matrix.weekTotals.w3)}</td>
                          <td className="num px-2 py-1.5 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(matrix.weekTotals.total)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Day-by-day week-separated detail */}
                <div>
                  <h4 className="text-xs font-semibold text-[#1E3A5F] mb-1.5">
                    2. Detalle Diario de Planificación (Octubre 2026)
                  </h4>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border border-[#D1D5DB] text-[10px]">
                      <thead>
                        <tr className="bg-[#F3F4F6]">
                          <th className="px-2 py-1 border border-[#D1D5DB] text-left">Fecha</th>
                          <th className="px-2 py-1 border border-[#D1D5DB] text-left">Horario</th>
                          <th className="px-2 py-1 border border-[#D1D5DB] text-right">Hrs</th>
                          <th className="px-2 py-1 border border-[#D1D5DB] text-left">Actividad</th>
                          <th className="px-2 py-1 border border-[#D1D5DB] text-left">Asignatura / Paralelo</th>
                          <th className="px-2 py-1 border border-[#D1D5DB] text-left">Tema / Observaciones</th>
                        </tr>
                      </thead>
                      <tbody>
                        {WEEK_GROUPS.map((wg) => {
                          const gRows = sortedRows.filter((r) => getOctoberWeekGroup(r.date) === wg.key);
                          const gSum = gRows.reduce((s, r) => s + (r.isHolidayRow ? 0 : r.hours), 0);
                          return (
                            <React.Fragment key={wg.key}>
                              <tr className="bg-[#EEF3F8] font-semibold text-[#1E3A5F]">
                                <td colSpan={6} className="px-2 py-1 border border-[#D1D5DB]">{wg.title}</td>
                              </tr>
                              {gRows.map((r) => {
                                const actObj = ACTIVITIES.find((a) => a.code === r.activityCode);
                                if (r.isHolidayRow) {
                                  return (
                                    <tr key={r.id} className="holiday-row bg-[#FEE2E2] text-[#991B1B]">
                                      <td className="px-2 py-1 border border-[#FCA5A5] font-medium whitespace-nowrap">{r.dayLabel}</td>
                                      <td colSpan={5} className="px-2 py-1 border border-[#FCA5A5] font-medium">
                                        FERIADO: {r.holidayLabel || 'Feriado nacional'}
                                      </td>
                                    </tr>
                                  );
                                }
                                return (
                                  <tr key={r.id}>
                                    <td className="px-2 py-1 border border-[#D1D5DB] whitespace-nowrap">{r.dayLabel}</td>
                                    <td className="px-2 py-1 border border-[#D1D5DB] font-mono whitespace-nowrap">
                                      {r.startTime && r.endTime ? `${r.startTime}–${r.endTime}` : '—'}
                                    </td>
                                    <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono">
                                      {formatHoursHHMM(r.hours)}
                                    </td>
                                    <td className="px-2 py-1 border border-[#D1D5DB]">
                                      {actObj ? actObj.label : r.isPrelectivoPlaceholder ? 'Sin actividad registrada' : '—'}
                                    </td>
                                    <td className="px-2 py-1 border border-[#D1D5DB]">
                                      {r.parallelId ? `${r.subjectName} (${r.parallelId})` : '—'}
                                    </td>
                                    <td className="px-2 py-1 border border-[#D1D5DB]">
                                      {r.topics.length > 0 ? r.topics.join('; ') : r.licenseReason || r.observations || '—'}
                                    </td>
                                  </tr>
                                );
                              })}
                              <tr className="total-row bg-[#F9FAFB] font-semibold">
                                <td colSpan={2} className="px-2 py-1 border border-[#D1D5DB]">
                                  TOTAL {wg.key === 'previa' ? 'SEMANA PREVIA' : wg.key.toUpperCase().replace('W', 'SEMANA ')}
                                </td>
                                <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono">
                                  {formatHoursHHMM(gSum)}
                                </td>
                                <td colSpan={3} className="px-2 py-1 border border-[#D1D5DB] text-[#4B5563] font-normal">
                                  {wg.key === 'previa'
                                    ? 'Previo al 12/10: sin exigencia'
                                    : Math.abs(gSum - weeklyHours) < 0.01
                                    ? 'CUADRA'
                                    : gSum < weeklyHours
                                    ? `Faltan ${formatHoursDecimal(weeklyHours - gSum)} h`
                                    : `Sobran ${formatHoursDecimal(gSum - weeklyHours)} h`}
                                </td>
                              </tr>
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            ) : (
              /* CONSOLIDADO 2026-2027 */
              <div>
                <h4 className="text-xs font-semibold text-[#1E3A5F] mb-1.5">
                  Resumen Consolidado Acumulado por Componente y Subactividad — Período {period}
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-[#D1D5DB] text-[11px]">
                    <thead>
                      <tr className="navy bg-[#1E3A5F] text-white">
                        <th className="px-2 py-1.5 border border-[#1E3A5F] text-left">COMPONENTE</th>
                        <th className="px-2 py-1.5 border border-[#1E3A5F] text-left">ACTIVIDAD</th>
                        <th className="px-2 py-1.5 border border-[#1E3A5F] text-right">OCT 2026</th>
                        <th className="px-2 py-1.5 border border-[#1E3A5F] text-center">NOV 2026</th>
                        <th className="px-2 py-1.5 border border-[#1E3A5F] text-center">DIC 2026</th>
                        <th className="px-2 py-1.5 border border-[#1E3A5F] text-center">ENE 2027</th>
                        <th className="px-2 py-1.5 border border-[#1E3A5F] text-center">FEB 2027</th>
                        <th className="px-2 py-1.5 border border-[#1E3A5F] text-right">ACUMULADO</th>
                      </tr>
                    </thead>
                    <tbody>
                      {matrix.rows.map((r, i) => (
                        <tr
                          key={`${r.componentCode}-${r.activityCode}-${i}`}
                          className={r.isTotalRow ? 'total-row bg-[#F3F4F6] font-semibold' : ''}
                        >
                          <td className="px-2 py-1 border border-[#D1D5DB] whitespace-nowrap">
                            {r.isTotalRow ? r.componentLabel : ''}
                          </td>
                          <td className="px-2 py-1 border border-[#D1D5DB]">{r.activityLabel}</td>
                          <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(r.values.total)}</td>
                          <td className="px-2 py-1 border border-[#D1D5DB] text-center text-[#9CA3AF]">Pendiente</td>
                          <td className="px-2 py-1 border border-[#D1D5DB] text-center text-[#9CA3AF]">Pendiente</td>
                          <td className="px-2 py-1 border border-[#D1D5DB] text-center text-[#9CA3AF]">Pendiente</td>
                          <td className="px-2 py-1 border border-[#D1D5DB] text-center text-[#9CA3AF]">Pendiente</td>
                          <td className="num px-2 py-1 border border-[#D1D5DB] text-right font-mono font-semibold">{formatHoursDecimal(r.values.total)}</td>
                        </tr>
                      ))}
                      <tr className="total-row bg-[#E5E7EB]/70 font-semibold">
                        <td colSpan={2} className="px-2 py-1.5 border border-[#D1D5DB]">TOTAL ACUMULADO</td>
                        <td className="num px-2 py-1.5 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(matrix.registeredTotal)}</td>
                        <td colSpan={4} className="px-2 py-1.5 border border-[#D1D5DB] text-center text-[#6B7280] font-normal">
                          Sin registros aún / Pendiente
                        </td>
                        <td className="num px-2 py-1.5 border border-[#D1D5DB] text-right font-mono">{formatHoursDecimal(matrix.registeredTotal)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="text-[11px] text-[#6B7280] mt-2">
                  Meta referencial del período {period}: {docente.periodRequiredHours ?? weeklyHours * 15} h según dedicación {docente.dedication || 'TC'} (acumulado actual calculado en vivo sobre los meses registrados).
                </p>
              </div>
            )}

            {/* Summary KPIs Footer */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="border border-[#E5E7EB] rounded-lg p-3 bg-[#F9FAFB]">
                <div className="text-[10px] text-[#6B7280] uppercase font-medium">Total horas registradas</div>
                <div className="text-base font-bold text-[#111827] mt-0.5">{formatHoursDecimal(matrix.registeredTotal)} h</div>
              </div>
              <div className="border border-[#E5E7EB] rounded-lg p-3 bg-[#F9FAFB]">
                <div className="text-[10px] text-[#6B7280] uppercase font-medium">Horas según dedicación</div>
                <div className="text-base font-bold text-[#111827] mt-0.5">{formatHoursDecimal(matrix.dedicationMonthlyTarget)} h</div>
              </div>
              <div className="border border-[#E5E7EB] rounded-lg p-3 bg-[#F9FAFB]">
                <div className="text-[10px] text-[#6B7280] uppercase font-medium">Saldo por cumplir (h)</div>
                <div className="text-base font-bold text-[#111827] mt-0.5">{formatHoursDecimal(matrix.balanceToFulfill)} h</div>
              </div>
              <div className="border border-[#E5E7EB] rounded-lg p-3 bg-[#F9FAFB]">
                <div className="text-[10px] text-[#6B7280] uppercase font-medium">% de cumplimiento</div>
                <div className={`text-base font-bold mt-0.5 ${complianceColor}`}>
                  {formatPctES(matrix.compliancePct)}
                </div>
              </div>
            </div>

            {/* Component snapshot row */}
            <div className="text-[10px] text-[#6B7280] flex flex-wrap gap-x-4 gap-y-1">
              {COMPONENTS.map((c) => {
                const row = matrix.rows.find((r) => r.componentCode === c.code && r.isTotalRow);
                return (
                  <span key={c.code}>
                    {c.shortLabel}: <strong className="text-[#374151]">{formatHoursDecimal(row?.values.total || 0)} h</strong>
                  </span>
                );
              })}
            </div>

            {/* Signature block */}
            <div className="pt-8 pb-2 flex justify-center">
              <div className="sig-box text-center min-w-[260px] border-t border-[#111827] pt-2">
                <div className="text-[11px] font-semibold text-[#111827]">FIRMA DEL DOCENTE</div>
                <div className="text-[11px] text-[#374151] mt-0.5">{docente.fullName}</div>
                <div className="text-[10px] font-mono text-[#6B7280]">C.C. {docente.cedula}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface GenericReportPreviewModalProps {
  title: string;
  subtitle: string;
  headers: string[];
  rows: (string | number)[][];
  extraNotes?: string[];
  filename: string;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export const GenericReportPreviewModal: React.FC<GenericReportPreviewModalProps> = ({
  title,
  subtitle,
  headers,
  rows,
  extraNotes = [],
  filename,
  onClose,
  onNotify,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    printHtmlReport(filename, ref.current?.innerHTML || '');
    onNotify('Vista imprimible PDF generada.');
  };

  const handleCSV = () => {
    downloadCSV(`${filename}.csv`, headers, rows);
    onNotify('Archivo CSV descargado.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[88vh] bg-white rounded-xl border border-[#E5E7EB] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">{title}</h3>
            <p className="text-[11px] text-[#6B7280] mt-0.5">{subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleCSV} className="btn-secondary h-8 px-3">
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F766E]" />
              Descargar CSV
            </button>
            <button type="button" onClick={handlePrint} className="btn-primary h-8 px-3.5">
              <Printer className="w-3.5 h-3.5" />
              Imprimir / Guardar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#E5E7EB]/60"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div ref={ref} className="space-y-4 text-xs text-[#111827]">
            <div className="header-box border border-[#E5E7EB] rounded-lg p-3.5 bg-[#F9FAFB]">
              <div className="text-sm font-bold text-[#1E3A5F]">
                SIGAD · FCA — Universidad Central del Ecuador
              </div>
              <div className="text-xs font-semibold text-[#111827] mt-1">{title}</div>
              <div className="text-[11px] text-[#4B5563] mt-0.5">{subtitle}</div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-[#D1D5DB] text-[11px]">
                <thead>
                  <tr className="navy bg-[#1E3A5F] text-white">
                    {headers.map((h, i) => (
                      <th key={i} className="px-2.5 py-1.5 border border-[#1E3A5F] text-left">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, rIdx) => (
                    <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-[#F9FAFB]' : ''}>
                      {r.map((cell, cIdx) => (
                        <td key={cIdx} className="px-2.5 py-1.5 border border-[#D1D5DB]">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {extraNotes.length > 0 && (
              <div className="text-[11px] text-[#4B5563] space-y-1 pt-1">
                {extraNotes.map((n, i) => (
                  <p key={i}>• {n}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
