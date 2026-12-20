import React, { useMemo, useState } from 'react';
import { FileText, Printer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OCTOBER_WEEK_COLUMNS, formatHoursDecimal } from '../data/catalogs';
import { computeTeacherMatrix, formatPctES } from '../utils/exportUtils';
import { TeacherReportPreviewModal } from './ReportPreviewModal';

interface ActivitySummaryMatrixProps {
  docenteCedula: string;
  readOnly?: boolean;
}

export const ActivitySummaryMatrix: React.FC<ActivitySummaryMatrixProps> = ({
  docenteCedula,
  readOnly = false,
}) => {
  const { state, notify } = useApp();
  const [pdfPreview, setPdfPreview] = useState<'mensual' | 'consolidado' | null>(null);

  const docente =
    state.users.find((u) => u.cedula === docenteCedula) ||
    state.users.find((u) => u.roles.includes('docente'));
  const weeklyHours = docente?.weeklyHours ?? 40;

  const docenteRows = useMemo(
    () => state.planningRows.filter((r) => r.docenteCedula === docente?.cedula),
    [state.planningRows, docente?.cedula]
  );

  const matrix = useMemo(
    () => computeTeacherMatrix(docenteRows, weeklyHours),
    [docenteRows, weeklyHours]
  );

  if (!docente) {
    return (
      <div className="card-surface p-6 text-sm text-[#4B5563]">
        No hay docentes disponibles para mostrar.
      </div>
    );
  }

  const pctBadgeClasses =
    matrix.compliancePct >= 100
      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
      : matrix.compliancePct >= 90
      ? 'bg-amber-50 border-amber-300 text-amber-800'
      : 'bg-red-50 border-red-200 text-red-800';

  const pctTextColor =
    matrix.compliancePct >= 100
      ? 'text-emerald-700'
      : matrix.compliancePct >= 90
      ? 'text-amber-700'
      : 'text-red-700';

  return (
    <div className="space-y-4">
      {/* Compact Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#4B5563]">
          <strong className="text-[#111827]">{docente.fullName}</strong> · C.C.{' '}
          <span className="font-mono">{docente.cedula}</span> · {docente.dedication || 'TC'} (
          {weeklyHours} h/sem)
          {readOnly && <span className="ml-2 font-semibold text-[#1E3A5F]">· Solo lectura</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPdfPreview('mensual')}
            className="btn-secondary h-8 px-3"
          >
            <Printer className="w-3.5 h-3.5 text-[#1E3A5F]" />
            Generar PDF Mensual
          </button>
          <button
            type="button"
            onClick={() => setPdfPreview('consolidado')}
            className="btn-secondary h-8 px-3"
          >
            <FileText className="w-3.5 h-3.5 text-[#1E3A5F]" />
            Generar PDF Consolidado
          </button>
        </div>
      </div>

      {/* Institutional Excel Matrix */}
      <div className="card-surface overflow-hidden">
        <div className="overflow-x-auto table-scroll">
          <table className="w-full min-w-[980px] border-collapse text-xs">
            <thead>
              {/* Navy Banner */}
              <tr>
                <th
                  colSpan={8}
                  className="bg-[#1E3A5F] text-white text-center font-semibold text-xs sm:text-sm py-3 px-4 tracking-wide border-b border-[#162C49]"
                >
                  RESUMEN DE ACTIVIDADES – MES DE OCTUBRE (horas por semana y total del mes)
                </th>
              </tr>

              {/* Exact Column Headers */}
              <tr className="bg-[#EEF3F8] text-[#1E3A5F] text-[11px] font-semibold">
                <th className="px-3 py-2.5 text-left border-b border-r border-[#CBD5E1] min-w-[205px]">
                  COMPONENTE
                </th>
                <th className="px-3 py-2.5 text-left border-b border-r border-[#CBD5E1] min-w-[255px]">
                  ACTIVIDAD
                </th>
                {OCTOBER_WEEK_COLUMNS.map((w) => (
                  <th
                    key={w.key}
                    className="px-2.5 py-2.5 text-center border-b border-r border-[#CBD5E1] min-w-[105px] whitespace-nowrap"
                  >
                    {w.label}
                  </th>
                ))}
                <th className="px-3 py-2.5 text-right border-b border-[#CBD5E1] min-w-[125px] whitespace-nowrap">
                  TOTAL DEL MES (horas)
                </th>
              </tr>

              {/* Subrow: Desde */}
              <tr className="bg-[#F3F4F6] text-[11px] text-[#4B5563]">
                <th className="px-3 py-1.5 text-left font-medium border-b border-r border-[#E5E7EB]" />
                <th className="px-3 py-1.5 text-right font-semibold border-b border-r border-[#E5E7EB]">
                  Desde:
                </th>
                {OCTOBER_WEEK_COLUMNS.map((w) => (
                  <th
                    key={w.key}
                    className="px-2.5 py-1.5 text-center font-mono font-normal border-b border-r border-[#E5E7EB]"
                  >
                    {w.desde}
                  </th>
                ))}
                <th className="px-3 py-1.5 border-b border-[#E5E7EB]" />
              </tr>

              {/* Subrow: Hasta */}
              <tr className="bg-[#F3F4F6] text-[11px] text-[#4B5563]">
                <th className="px-3 py-1.5 text-left font-medium border-b border-r border-[#CBD5E1]" />
                <th className="px-3 py-1.5 text-right font-semibold border-b border-r border-[#CBD5E1]">
                  Hasta:
                </th>
                {OCTOBER_WEEK_COLUMNS.map((w) => (
                  <th
                    key={w.key}
                    className="px-2.5 py-1.5 text-center font-mono font-normal border-b border-r border-[#CBD5E1]"
                  >
                    {w.hasta}
                  </th>
                ))}
                <th className="px-3 py-1.5 border-b border-[#CBD5E1]" />
              </tr>
            </thead>

            <tbody>
              {matrix.rows.map((r, idx) => {
                if (r.isTotalRow) {
                  return (
                    <tr
                      key={`${r.componentCode}-total-${idx}`}
                      className="bg-[#F3F4F6] font-semibold text-[#111827] border-t border-[#CBD5E1]"
                    >
                      <td className="px-3 py-2 border-b border-r border-[#CBD5E1] whitespace-nowrap">
                        {r.componentLabel}
                      </td>
                      <td className="px-3 py-2 border-b border-r border-[#CBD5E1] text-[#1E3A5F]">
                        {r.activityLabel}
                      </td>
                      <td className="px-2.5 py-2 border-b border-r border-[#CBD5E1] text-right font-mono">
                        {formatHoursDecimal(r.values.prev1)}
                      </td>
                      <td className="px-2.5 py-2 border-b border-r border-[#CBD5E1] text-right font-mono">
                        {formatHoursDecimal(r.values.prev2)}
                      </td>
                      <td className="px-2.5 py-2 border-b border-r border-[#CBD5E1] text-right font-mono">
                        {formatHoursDecimal(r.values.w1)}
                      </td>
                      <td className="px-2.5 py-2 border-b border-r border-[#CBD5E1] text-right font-mono">
                        {formatHoursDecimal(r.values.w2)}
                      </td>
                      <td className="px-2.5 py-2 border-b border-r border-[#CBD5E1] text-right font-mono">
                        {formatHoursDecimal(r.values.w3)}
                      </td>
                      <td className="px-3 py-2 border-b border-[#CBD5E1] text-right font-mono bg-[#EEF3F8]/60 text-[#1E3A5F]">
                        {formatHoursDecimal(r.values.total)}
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr
                    key={`${r.componentCode}-${r.activityCode}-${idx}`}
                    className="bg-white hover:bg-[#F9FAFB] text-[#374151]"
                  >
                    <td className="px-3 py-1.5 border-b border-r border-[#E5E7EB]" />
                    <td className="px-3 py-1.5 border-b border-r border-[#E5E7EB] pl-5">
                      {r.activityLabel}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 border-b border-r border-[#E5E7EB] text-right font-mono ${
                        r.values.prev1 === 0 ? 'text-[#9CA3AF]' : 'text-[#111827] font-medium'
                      }`}
                    >
                      {formatHoursDecimal(r.values.prev1)}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 border-b border-r border-[#E5E7EB] text-right font-mono ${
                        r.values.prev2 === 0 ? 'text-[#9CA3AF]' : 'text-[#111827] font-medium'
                      }`}
                    >
                      {formatHoursDecimal(r.values.prev2)}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 border-b border-r border-[#E5E7EB] text-right font-mono ${
                        r.values.w1 === 0 ? 'text-[#9CA3AF]' : 'text-[#111827] font-medium'
                      }`}
                    >
                      {formatHoursDecimal(r.values.w1)}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 border-b border-r border-[#E5E7EB] text-right font-mono ${
                        r.values.w2 === 0 ? 'text-[#9CA3AF]' : 'text-[#111827] font-medium'
                      }`}
                    >
                      {formatHoursDecimal(r.values.w2)}
                    </td>
                    <td
                      className={`px-2.5 py-1.5 border-b border-r border-[#E5E7EB] text-right font-mono ${
                        r.values.w3 === 0 ? 'text-[#9CA3AF]' : 'text-[#111827] font-medium'
                      }`}
                    >
                      {formatHoursDecimal(r.values.w3)}
                    </td>
                    <td
                      className={`px-3 py-1.5 border-b border-[#E5E7EB] text-right font-mono ${
                        r.values.total === 0 ? 'text-[#9CA3AF]' : 'text-[#111827] font-semibold'
                      }`}
                    >
                      {formatHoursDecimal(r.values.total)}
                    </td>
                  </tr>
                );
              })}

              {/* Footer Control Rows */}
              <tr className="bg-[#EEF3F8] font-bold text-[#111827] border-t-2 border-[#1E3A5F]/40">
                <td colSpan={2} className="px-3 py-2.5 border-b border-r border-[#CBD5E1]">
                  TOTAL DE HORAS
                </td>
                <td className="px-2.5 py-2.5 border-b border-r border-[#CBD5E1] text-right font-mono">
                  {formatHoursDecimal(matrix.weekTotals.prev1)}
                </td>
                <td className="px-2.5 py-2.5 border-b border-r border-[#CBD5E1] text-right font-mono">
                  {formatHoursDecimal(matrix.weekTotals.prev2)}
                </td>
                <td className="px-2.5 py-2.5 border-b border-r border-[#CBD5E1] text-right font-mono">
                  {formatHoursDecimal(matrix.weekTotals.w1)}
                </td>
                <td className="px-2.5 py-2.5 border-b border-r border-[#CBD5E1] text-right font-mono">
                  {formatHoursDecimal(matrix.weekTotals.w2)}
                </td>
                <td className="px-2.5 py-2.5 border-b border-r border-[#CBD5E1] text-right font-mono">
                  {formatHoursDecimal(matrix.weekTotals.w3)}
                </td>
                <td className="px-3 py-2.5 border-b border-[#CBD5E1] text-right font-mono text-[#1E3A5F]">
                  {formatHoursDecimal(matrix.weekTotals.total)}
                </td>
              </tr>

              <tr className="bg-[#F9FAFB] font-medium text-[#374151]">
                <td colSpan={2} className="px-3 py-2 border-b border-r border-[#E5E7EB]">
                  HORAS ESPERADAS
                  <span className="block text-[10px] font-normal text-[#6B7280]">
                    Octubre (3 sem. lectivas): {matrix.dedicationMonthlyTarget} h · 1 mes completo de 4 sem. equivale a {matrix.fullFourWeekMonth} h ({docente.dedication || 'TC'})
                  </span>
                </td>
                <td className="px-2.5 py-2 border-b border-r border-[#E5E7EB] text-right font-mono">
                  {formatHoursDecimal(matrix.expectedByWeek.prev1)}
                </td>
                <td className="px-2.5 py-2 border-b border-r border-[#E5E7EB] text-right font-mono">
                  {formatHoursDecimal(matrix.expectedByWeek.prev2)}
                </td>
                <td className="px-2.5 py-2 border-b border-r border-[#E5E7EB] text-right font-mono">
                  {formatHoursDecimal(matrix.expectedByWeek.w1)}
                </td>
                <td className="px-2.5 py-2 border-b border-r border-[#E5E7EB] text-right font-mono">
                  {formatHoursDecimal(matrix.expectedByWeek.w2)}
                </td>
                <td className="px-2.5 py-2 border-b border-r border-[#E5E7EB] text-right font-mono">
                  {formatHoursDecimal(matrix.expectedByWeek.w3)}
                </td>
                <td className="px-3 py-2 border-b border-[#E5E7EB] text-right font-mono font-semibold">
                  {formatHoursDecimal(matrix.expectedByWeek.total)}
                </td>
              </tr>

              <tr className="bg-white font-semibold text-[#111827]">
                <td colSpan={2} className="px-3 py-2 border-b border-r border-[#E5E7EB]">
                  DIFERENCIA
                </td>
                {(['prev1', 'prev2', 'w1', 'w2', 'w3', 'total'] as const).map((key) => {
                  const val = matrix.diffByWeek[key];
                  const isZero = Math.abs(val) < 0.01;
                  const cls = isZero
                    ? 'text-emerald-700'
                    : val < 0
                    ? 'text-amber-700'
                    : 'text-[#1E3A5F]';
                  return (
                    <td
                      key={key}
                      className={`px-2.5 py-2 border-b border-r last:border-r-0 border-[#E5E7EB] text-right font-mono ${cls}`}
                    >
                      {val > 0 ? `+${formatHoursDecimal(val)}` : formatHoursDecimal(val)}
                    </td>
                  );
                })}
              </tr>

              <tr className="bg-[#F9FAFB] text-[11px]">
                <td colSpan={2} className="px-3 py-2.5 border-r border-[#E5E7EB] font-semibold text-[#374151]">
                  CONTROL DE LAS HORAS SEMANALES
                </td>
                {(['prev1', 'prev2', 'w1', 'w2', 'w3'] as const).map((key) => {
                  const txt = matrix.controlText[key];
                  const isPrev = key === 'prev1' || key === 'prev2';
                  const isOk = txt === 'CUADRA';
                  return (
                    <td
                      key={key}
                      className="px-2 py-2.5 border-r border-[#E5E7EB] text-center align-middle"
                    >
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold leading-tight ${
                          isPrev
                            ? 'bg-[#E5E7EB]/80 text-[#4B5563]'
                            : isOk
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-300'
                        }`}
                      >
                        {txt}
                      </span>
                    </td>
                  );
                })}
                <td className="px-3 py-2.5 text-center">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded border text-[10px] font-semibold ${pctBadgeClasses}`}
                  >
                    {formatPctES(matrix.compliancePct)}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Compact Monthly Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="card-surface p-4">
          <div className="text-[11px] font-medium text-[#6B7280]">
            TOTAL HORAS REGISTRADAS
          </div>
          <div className="text-xl font-semibold text-[#111827] mt-1 font-mono">
            {formatHoursDecimal(matrix.registeredTotal)} h
          </div>
        </div>

        <div className="card-surface p-4">
          <div className="text-[11px] font-medium text-[#6B7280]">
            HORAS MENSUALES SEGÚN DEDICACIÓN
          </div>
          <div className="text-xl font-semibold text-[#111827] mt-1 font-mono">
            {formatHoursDecimal(matrix.dedicationMonthlyTarget)} h
          </div>
          <div className="text-[10px] text-[#6B7280] mt-0.5">
            Mes completo (4 sem.): {matrix.fullFourWeekMonth} h
          </div>
        </div>

        <div className="card-surface p-4">
          <div className="text-[11px] font-medium text-[#6B7280]">
            SALDO POR CUMPLIR (HORAS)
          </div>
          <div className="text-xl font-semibold text-[#111827] mt-1 font-mono">
            {formatHoursDecimal(matrix.balanceToFulfill)} h
          </div>
        </div>

        <div className="card-surface p-4">
          <div className="text-[11px] font-medium text-[#6B7280]">
            % DE CUMPLIMIENTO
          </div>
          <div className={`text-xl font-semibold mt-1 font-mono ${pctTextColor}`}>
            {formatPctES(matrix.compliancePct)}
          </div>
          <div className="text-[10px] text-[#6B7280] mt-0.5">
            Verde ≥100% · Amarillo 90%–99,9% · Rojo &lt;90%
          </div>
        </div>
      </div>

      {/* Printable Official PDF Preview Modals */}
      {pdfPreview && (
        <TeacherReportPreviewModal
          mode={pdfPreview}
          docente={docente}
          period={state.period}
          rows={docenteRows}
          onClose={() => setPdfPreview(null)}
          onNotify={(msg) => notify(msg)}
        />
      )}
    </div>
  );
};
