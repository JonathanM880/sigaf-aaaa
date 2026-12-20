import React, { useMemo, useState } from 'react';
import { Printer, FileText, FileSpreadsheet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ACTIVITIES, COMPONENTS } from '../data/catalogs';
import {
  OCTOBER_COLUMNS,
  formatOneDecimal,
  getComplianceTone,
  getOctoberColIdForDate,
  getWeeklyControlLabel,
} from '../utils/octoberWeeks';
import {
  ExportReportModal,
  ExportReportPayload,
  downloadCSV,
} from './ExportReportModal';

interface ActivitySummaryTableProps {
  docenteCedula: string;
  readOnly?: boolean;
}

const OTHER_MONTHS = [
  'Noviembre 2026',
  'Diciembre 2026',
  'Enero 2027',
  'Febrero 2027',
];

export const ActivitySummaryTable: React.FC<ActivitySummaryTableProps> = ({
  docenteCedula,
  readOnly = false,
}) => {
  const { state, notify } = useApp();
  const [exportPayload, setExportPayload] = useState<ExportReportPayload | null>(null);

  const docente = state.users.find((u) => u.cedula === docenteCedula);
  const expectedWeekly = docente?.weeklyHours ?? 40;
  const expectedMonthly = expectedWeekly * 3; // 3 lective weeks in October 2026

  const docenteRows = useMemo(
    () =>
      state.planningRows.filter(
        (r) => r.docenteCedula === docenteCedula && !r.isHoliday && !r.isPrelectivoPlaceholder
      ),
    [state.planningRows, docenteCedula]
  );

  // Matrix: activityCode -> { prev1, prev2, s1, s2, s3, total }
  const matrix = useMemo(() => {
    const actMap: Record<string, Record<string, number>> = {};
    ACTIVITIES.forEach((a) => {
      actMap[a.code] = { prev1: 0, prev2: 0, s1: 0, s2: 0, s3: 0, total: 0 };
    });

    docenteRows.forEach((r) => {
      if (!r.activityCode) return;
      const colId = getOctoberColIdForDate(r.date);
      if (!colId) return;
      const hrs = Number(r.hours) || 0;
      if (!actMap[r.activityCode]) {
        actMap[r.activityCode] = { prev1: 0, prev2: 0, s1: 0, s2: 0, s3: 0, total: 0 };
      }
      actMap[r.activityCode][colId] += hrs;
      actMap[r.activityCode].total += hrs;
    });

    const compTotals: Record<string, Record<string, number>> = {};
    COMPONENTS.forEach((c) => {
      const subActs = ACTIVITIES.filter((a) => a.componentCode === c.code);
      const totals = { prev1: 0, prev2: 0, s1: 0, s2: 0, s3: 0, total: 0 };
      subActs.forEach((a) => {
        const row = actMap[a.code];
        totals.prev1 += row.prev1;
        totals.prev2 += row.prev2;
        totals.s1 += row.s1;
        totals.s2 += row.s2;
        totals.s3 += row.s3;
        totals.total += row.total;
      });
      compTotals[c.code] = totals;
    });

    const grandTotal = { prev1: 0, prev2: 0, s1: 0, s2: 0, s3: 0, total: 0 };
    COMPONENTS.forEach((c) => {
      const ct = compTotals[c.code];
      grandTotal.prev1 += ct.prev1;
      grandTotal.prev2 += ct.prev2;
      grandTotal.s1 += ct.s1;
      grandTotal.s2 += ct.s2;
      grandTotal.s3 += ct.s3;
      grandTotal.total += ct.total;
    });

    return { actMap, compTotals, grandTotal };
  }, [docenteRows]);

  const expectedByCol: Record<string, number> = {
    prev1: 0,
    prev2: 0,
    s1: expectedWeekly,
    s2: expectedWeekly,
    s3: expectedWeekly,
    total: expectedMonthly,
  };

  const buildSummaryCsvRows = () => {
    const out: (string | number)[][] = [];
    COMPONENTS.forEach((c) => {
      const ct = matrix.compTotals[c.code];
      out.push([
        c.label,
        'TOTAL DEL COMPONENTE',
        formatOneDecimal(ct.prev1),
        formatOneDecimal(ct.prev2),
        formatOneDecimal(ct.s1),
        formatOneDecimal(ct.s2),
        formatOneDecimal(ct.s3),
        formatOneDecimal(ct.total),
      ]);
      ACTIVITIES.filter((a) => a.componentCode === c.code).forEach((a) => {
        const row = matrix.actMap[a.code];
        out.push([
          c.shortLabel,
          a.label,
          formatOneDecimal(row.prev1),
          formatOneDecimal(row.prev2),
          formatOneDecimal(row.s1),
          formatOneDecimal(row.s2),
          formatOneDecimal(row.s3),
          formatOneDecimal(row.total),
        ]);
      });
    });
    const gt = matrix.grandTotal;
    out.push([
      'TOTAL',
      'TOTAL DE HORAS',
      formatOneDecimal(gt.prev1),
      formatOneDecimal(gt.prev2),
      formatOneDecimal(gt.s1),
      formatOneDecimal(gt.s2),
      formatOneDecimal(gt.s3),
      formatOneDecimal(gt.total),
    ]);
    out.push([
      'TOTAL',
      'HORAS ESPERADAS',
      formatOneDecimal(0),
      formatOneDecimal(0),
      formatOneDecimal(expectedWeekly),
      formatOneDecimal(expectedWeekly),
      formatOneDecimal(expectedWeekly),
      formatOneDecimal(expectedMonthly),
    ]);
    return out;
  };

  const summaryHeaders = [
    'COMPONENTE',
    'ACTIVIDAD',
    'SEM. PREVIA (01/10–03/10)',
    'SEM. PREVIA (05/10–10/10)',
    'SEMANA 1 (12/10–17/10)',
    'SEMANA 2 (19/10–24/10)',
    'SEMANA 3 (26/10–31/10)',
    'TOTAL DEL MES (h)',
  ];

  const handleOpenMonthlyPdf = () => {
    const dayRows = state.planningRows
      .filter((r) => r.docenteCedula === docenteCedula && (!r.isPrelectivoPlaceholder || r.hours > 0))
      .sort((a, b) => (a.date !== b.date ? a.date.localeCompare(b.date) : a.startTime.localeCompare(b.startTime)))
      .map((r) => [
        r.dayLabel,
        r.isHoliday ? 'FERIADO' : `${r.startTime}–${r.endTime}`,
        r.isHoliday ? '0.0' : formatOneDecimal(r.hours),
        r.isHoliday ? r.holidayLabel || 'Independencia de Guayaquil' : r.activityCode || '—',
        r.parallelId || '—',
        r.observations || '—',
      ]);

    const totalPct = expectedMonthly > 0 ? (matrix.grandTotal.total / expectedMonthly) * 100 : 0;

    setExportPayload({
      title: 'Reporte Mensual DAC-AC-F2-003 — Octubre 2026',
      subtitle: `Resumen de actividades por semana y detalle diario · Período ${state.period}`,
      fileNameBase: `DAC-AC-F2-003_Oct2026_${docenteCedula}`,
      metaLines: [
        { label: 'Docente', value: docente?.fullName || docenteCedula },
        { label: 'No. C.C.', value: docenteCedula },
        { label: 'Dedicación', value: `${docente?.dedication || 'TC'} (${expectedWeekly} h/sem)` },
        { label: 'Categoría', value: docente?.category || 'Titular' },
        { label: 'Régimen', value: docente?.regime || 'LOES' },
        { label: 'Mes', value: 'Octubre 2026 (3 sem. lectivas)' },
      ],
      kpis: [
        { label: 'Horas ejecutadas', value: `${formatOneDecimal(matrix.grandTotal.total)} h` },
        { label: 'Horas esperadas', value: `${formatOneDecimal(expectedMonthly)} h`, note: `4 sem = ${expectedWeekly * 4} h` },
        { label: 'Diferencia', value: `${formatOneDecimal(matrix.grandTotal.total - expectedMonthly)} h` },
        { label: '% Cumplimiento', value: `${formatOneDecimal(totalPct)}%` },
      ],
      tables: [
        {
          title: 'Resumen de Actividades — Mes de Octubre (7 Componentes)',
          headers: summaryHeaders,
          rows: buildSummaryCsvRows(),
          alignRightCols: [2, 3, 4, 5, 6, 7],
        },
        {
          title: 'Detalle Diario / Semanal Registrado',
          headers: ['Fecha', 'Horario', 'Hrs', 'Actividad / Feriado', 'Paralelo', 'Observaciones'],
          rows: dayRows,
          alignRightCols: [2],
        },
      ],
      footnote: `Nota: Mes de 4 semanas lectivas equivaldría a ${expectedWeekly * 4} h (${docente?.dedication || 'TC'}). Octubre 2026 contempla 3 semanas lectivas (12–31 oct).`,
      showSignature: true,
      signatureName: docente?.fullName,
      signatureSubtitle: `C.C. ${docenteCedula} · Firma del Docente`,
    });
  };

  const handleOpenConsolidatedPdf = () => {
    const compRows = COMPONENTS.map((c) => {
      const oct = matrix.compTotals[c.code].total;
      return [
        c.label,
        formatOneDecimal(oct),
        'Pendiente',
        'Pendiente',
        'Pendiente',
        'Pendiente',
        formatOneDecimal(oct),
      ];
    });
    compRows.push([
      'TOTAL ACUMULADO',
      formatOneDecimal(matrix.grandTotal.total),
      'Pendiente',
      'Pendiente',
      'Pendiente',
      'Pendiente',
      formatOneDecimal(matrix.grandTotal.total),
    ]);

    setExportPayload({
      title: `Consolidado Acumulado — Período ${state.period}`,
      subtitle: 'Resumen acumulado por componente académico (Octubre real; otros meses pendientes)',
      fileNameBase: `Consolidado_${state.period}_${docenteCedula}`,
      metaLines: [
        { label: 'Docente', value: docente?.fullName || docenteCedula },
        { label: 'No. C.C.', value: docenteCedula },
        { label: 'Dedicación', value: `${docente?.dedication || 'TC'} (${expectedWeekly} h/sem)` },
        { label: 'Período', value: state.period },
        { label: 'Requeridas período', value: `${docente?.periodRequiredHours ?? expectedWeekly * 15} h` },
      ],
      tables: [
        {
          title: 'Acumulado Mensual por Componente (horas)',
          headers: ['Componente', 'Octubre 2026', ...OTHER_MONTHS, 'Acumulado Real (h)'],
          rows: compRows,
          alignRightCols: [1, 6],
        },
      ],
      footnote: 'Los meses Noviembre 2026 a Febrero 2027 figuran como Pendiente hasta su registro correspondiente.',
      showSignature: true,
      signatureName: docente?.fullName,
      signatureSubtitle: `C.C. ${docenteCedula} · Firma del Docente`,
    });
  };

  const handleDownloadCsv = () => {
    downloadCSV(`Resumen_Oct2026_${docenteCedula}`, summaryHeaders, buildSummaryCsvRows());
    notify(`Archivo Resumen_Oct2026_${docenteCedula}.csv descargado.`);
  };

  const renderComplianceBadge = (pct: number | null) => {
    if (pct === null) {
      return <span className="text-[#6B7280] font-normal">—</span>;
    }
    const tone = getComplianceTone(pct);
    const cls =
      tone === 'green'
        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
        : tone === 'yellow'
        ? 'bg-amber-50 text-amber-800 border-amber-200'
        : 'bg-red-50 text-red-800 border-red-200';
    return (
      <span className={`inline-block px-2 py-0.5 rounded border font-mono text-[11px] font-semibold ${cls}`}>
        {formatOneDecimal(pct)}%
      </span>
    );
  };

  const totalPct =
    expectedMonthly > 0 ? (matrix.grandTotal.total / expectedMonthly) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs text-[#4B5563]">
          <span className="font-semibold text-[#111827]">{docente?.fullName}</span>
          {' · '}
          <span>
            {docente?.dedication || 'TC'} ({expectedWeekly} h/sem · {expectedMonthly} h en 3 sem. lectivas)
          </span>
          {readOnly && <span className="ml-2 font-medium text-[#1E3A5F]">· Solo lectura</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button type="button" onClick={handleDownloadCsv} className="btn-secondary h-8">
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#1E3A5F]" />
            CSV
          </button>
          <button type="button" onClick={handleOpenMonthlyPdf} className="btn-secondary h-8">
            <Printer className="w-3.5 h-3.5 text-[#1E3A5F]" />
            Generar PDF Mensual
          </button>
          <button type="button" onClick={handleOpenConsolidatedPdf} className="btn-primary h-8">
            <FileText className="w-3.5 h-3.5" />
            Generar PDF Consolidado
          </button>
        </div>
      </div>

      {/* Main Summary Table */}
      <div className="card-surface overflow-hidden">
        {/* Institutional Navy Title Banner */}
        <div className="bg-[#1E3A5F] text-white px-4 py-3 text-xs sm:text-sm font-semibold tracking-wide">
          RESUMEN DE ACTIVIDADES – MES DE OCTUBRE (horas por semana y total del mes)
        </div>

        <div className="overflow-x-auto table-scroll">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[#F9FAFB] border-b border-[#E5E7EB] text-[#111827]">
                <th className="px-3 py-2.5 text-left font-semibold border-r border-[#E5E7EB] min-w-[180px]">
                  COMPONENTE
                </th>
                <th className="px-3 py-2.5 text-left font-semibold border-r border-[#E5E7EB] min-w-[230px]">
                  ACTIVIDAD
                </th>
                {OCTOBER_COLUMNS.map((col) => (
                  <th
                    key={col.id}
                    className="px-2.5 py-2.5 text-center font-semibold border-r border-[#E5E7EB] min-w-[105px] whitespace-nowrap"
                  >
                    {col.shortTitle}
                  </th>
                ))}
                <th className="px-3 py-2.5 text-center font-semibold min-w-[125px] bg-[#EEF3F8] text-[#1E3A5F] whitespace-nowrap">
                  TOTAL DEL MES (horas)
                </th>
              </tr>

              {/* Subfila fija: Desde */}
              <tr className="bg-white border-b border-[#E5E7EB] text-[11px] text-[#4B5563]">
                <td className="px-3 py-1.5 border-r border-[#E5E7EB]" colSpan={2}>
                  <span className="font-semibold text-[#111827]">Desde</span>
                </td>
                {OCTOBER_COLUMNS.map((col) => (
                  <td
                    key={col.id}
                    className="px-2.5 py-1.5 text-center font-mono border-r border-[#E5E7EB]"
                  >
                    {col.desde}
                  </td>
                ))}
                <td className="px-3 py-1.5 text-center bg-[#F9FAFB] text-[#6B7280]">—</td>
              </tr>

              {/* Subfila fija: Hasta */}
              <tr className="bg-white border-b-2 border-[#D1D5DB] text-[11px] text-[#4B5563]">
                <td className="px-3 py-1.5 border-r border-[#E5E7EB]" colSpan={2}>
                  <span className="font-semibold text-[#111827]">Hasta</span>
                </td>
                {OCTOBER_COLUMNS.map((col) => (
                  <td
                    key={col.id}
                    className="px-2.5 py-1.5 text-center font-mono border-r border-[#E5E7EB]"
                  >
                    {col.hasta}
                  </td>
                ))}
                <td className="px-3 py-1.5 text-center bg-[#F9FAFB] text-[#6B7280]">—</td>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E5E7EB]">
              {COMPONENTS.map((comp) => {
                const subActs = ACTIVITIES.filter((a) => a.componentCode === comp.code);
                const ct = matrix.compTotals[comp.code];

                return (
                  <React.Fragment key={comp.code}>
                    {/* Bold gray TOTAL DEL COMPONENTE row BEFORE its subactivities */}
                    <tr className="bg-[#F3F4F6] font-semibold text-[#111827]">
                      <td className="px-3 py-2 border-r border-[#E5E7EB] whitespace-nowrap">
                        {comp.label}
                      </td>
                      <td className="px-3 py-2 border-r border-[#E5E7EB] text-[11px] tracking-wide">
                        TOTAL DEL COMPONENTE
                      </td>
                      {OCTOBER_COLUMNS.map((col) => (
                        <td
                          key={col.id}
                          className="px-2.5 py-2 text-right font-mono border-r border-[#E5E7EB]"
                        >
                          {formatOneDecimal(ct[col.id])}
                        </td>
                      ))}
                      <td className="px-3 py-2 text-right font-mono bg-[#EEF3F8] text-[#1E3A5F]">
                        {formatOneDecimal(ct.total)}
                      </td>
                    </tr>

                    {/* Subactivities */}
                    {subActs.map((act) => {
                      const vals = matrix.actMap[act.code];
                      return (
                        <tr key={act.code} className="bg-white hover:bg-[#F9FAFB]">
                          <td className="px-3 py-1.5 border-r border-[#E5E7EB] text-[#6B7280]">
                            {/* blank under component label for clean Excel look */}
                          </td>
                          <td className="px-3 py-1.5 border-r border-[#E5E7EB] text-[#374151]">
                            {act.label}
                          </td>
                          {OCTOBER_COLUMNS.map((col) => {
                            const v = vals[col.id];
                            return (
                              <td
                                key={col.id}
                                className={`px-2.5 py-1.5 text-right font-mono border-r border-[#E5E7EB] ${
                                  v > 0 ? 'text-[#111827] font-medium' : 'text-[#9CA3AF]'
                                }`}
                              >
                                {formatOneDecimal(v)}
                              </td>
                            );
                          })}
                          <td
                            className={`px-3 py-1.5 text-right font-mono bg-[#F9FAFB] ${
                              vals.total > 0 ? 'text-[#111827] font-semibold' : 'text-[#9CA3AF]'
                            }`}
                          >
                            {formatOneDecimal(vals.total)}
                          </td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                );
              })}
            </tbody>

            {/* Footer Totals & Control */}
            <tfoot>
              {/* TOTAL DE HORAS */}
              <tr className="bg-[#EEF3F8] border-t-2 border-[#1E3A5F] font-bold text-[#1E3A5F]">
                <td colSpan={2} className="px-3 py-2.5 border-r border-[#C6D4E3]">
                  TOTAL DE HORAS
                </td>
                {OCTOBER_COLUMNS.map((col) => (
                  <td
                    key={col.id}
                    className="px-2.5 py-2.5 text-right font-mono border-r border-[#C6D4E3]"
                  >
                    {formatOneDecimal(matrix.grandTotal[col.id])}
                  </td>
                ))}
                <td className="px-3 py-2.5 text-right font-mono text-sm">
                  {formatOneDecimal(matrix.grandTotal.total)}
                </td>
              </tr>

              {/* HORAS ESPERADAS */}
              <tr className="bg-[#F9FAFB] border-t border-[#E5E7EB] font-semibold text-[#111827]">
                <td colSpan={2} className="px-3 py-2 border-r border-[#E5E7EB]">
                  HORAS ESPERADAS
                  <span className="ml-2 text-[10px] font-normal text-[#6B7280]">
                    (4 sem = 160 / 80 / 48 h)
                  </span>
                </td>
                {OCTOBER_COLUMNS.map((col) => (
                  <td
                    key={col.id}
                    className="px-2.5 py-2 text-right font-mono border-r border-[#E5E7EB] text-[#4B5563]"
                  >
                    {formatOneDecimal(expectedByCol[col.id])}
                  </td>
                ))}
                <td className="px-3 py-2 text-right font-mono bg-[#F3F4F6]">
                  {formatOneDecimal(expectedMonthly)}
                </td>
              </tr>

              {/* DIFERENCIA */}
              <tr className="bg-white border-t border-[#E5E7EB] text-[#111827]">
                <td colSpan={2} className="px-3 py-2 font-semibold border-r border-[#E5E7EB]">
                  DIFERENCIA
                </td>
                {OCTOBER_COLUMNS.map((col) => {
                  const diff = matrix.grandTotal[col.id] - expectedByCol[col.id];
                  return (
                    <td
                      key={col.id}
                      className={`px-2.5 py-2 text-right font-mono border-r border-[#E5E7EB] ${
                        col.isPrelectivo
                          ? 'text-[#6B7280]'
                          : Math.abs(diff) < 0.05
                          ? 'text-emerald-700 font-semibold'
                          : 'text-amber-700 font-semibold'
                      }`}
                    >
                      {diff > 0 ? `+${formatOneDecimal(diff)}` : formatOneDecimal(diff)}
                    </td>
                  );
                })}
                <td
                  className={`px-3 py-2 text-right font-mono bg-[#F9FAFB] font-semibold ${
                    Math.abs(matrix.grandTotal.total - expectedMonthly) < 0.05
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {matrix.grandTotal.total - expectedMonthly > 0
                    ? `+${formatOneDecimal(matrix.grandTotal.total - expectedMonthly)}`
                    : formatOneDecimal(matrix.grandTotal.total - expectedMonthly)}
                </td>
              </tr>

              {/* CONTROL SEMANAL */}
              <tr className="bg-white border-t border-[#E5E7EB]">
                <td colSpan={2} className="px-3 py-2 font-semibold text-[#111827] border-r border-[#E5E7EB]">
                  CONTROL SEMANAL
                </td>
                {OCTOBER_COLUMNS.map((col) => {
                  const ctrl = getWeeklyControlLabel(
                    col.isPrelectivo,
                    matrix.grandTotal[col.id],
                    expectedByCol[col.id]
                  );
                  return (
                    <td
                      key={col.id}
                      className={`px-2 py-2 text-center text-[10px] leading-tight border-r border-[#E5E7EB] font-medium ${
                        ctrl.tone === 'ok'
                          ? 'text-emerald-700 bg-emerald-50/60'
                          : ctrl.tone === 'warn'
                          ? 'text-amber-800 bg-amber-50/60'
                          : 'text-[#6B7280]'
                      }`}
                    >
                      {ctrl.text}
                    </td>
                  );
                })}
                <td className="px-3 py-2 text-center bg-[#F9FAFB] text-[11px] font-semibold">
                  {(() => {
                    const ctrl = getWeeklyControlLabel(false, matrix.grandTotal.total, expectedMonthly);
                    return (
                      <span className={ctrl.tone === 'ok' ? 'text-emerald-700' : 'text-amber-800'}>
                        {ctrl.text}
                      </span>
                    );
                  })()}
                </td>
              </tr>

              {/* SALDO */}
              <tr className="bg-[#F9FAFB] border-t border-[#E5E7EB] text-[#111827]">
                <td colSpan={2} className="px-3 py-2 font-semibold border-r border-[#E5E7EB]">
                  SALDO
                </td>
                {(() => {
                  let runningSaldo = 0;
                  return OCTOBER_COLUMNS.map((col) => {
                    if (!col.isPrelectivo) {
                      runningSaldo += matrix.grandTotal[col.id] - expectedByCol[col.id];
                    }
                    return (
                      <td
                        key={col.id}
                        className="px-2.5 py-2 text-right font-mono border-r border-[#E5E7EB] text-[#374151]"
                      >
                        {col.isPrelectivo ? '0.0' : formatOneDecimal(runningSaldo)}
                      </td>
                    );
                  });
                })()}
                <td className="px-3 py-2 text-right font-mono font-semibold bg-[#F3F4F6]">
                  {formatOneDecimal(matrix.grandTotal.total - expectedMonthly)}
                </td>
              </tr>

              {/* % CUMPLIMIENTO */}
              <tr className="bg-white border-t border-[#E5E7EB]">
                <td colSpan={2} className="px-3 py-2.5 font-semibold text-[#111827] border-r border-[#E5E7EB]">
                  % CUMPLIMIENTO
                </td>
                {OCTOBER_COLUMNS.map((col) => {
                  const pct = col.isPrelectivo
                    ? null
                    : expectedByCol[col.id] > 0
                    ? (matrix.grandTotal[col.id] / expectedByCol[col.id]) * 100
                    : 0;
                  return (
                    <td
                      key={col.id}
                      className="px-2.5 py-2.5 text-center border-r border-[#E5E7EB]"
                    >
                      {renderComplianceBadge(pct)}
                    </td>
                  );
                })}
                <td className="px-3 py-2.5 text-center bg-[#F9FAFB]">
                  {renderComplianceBadge(totalPct)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {exportPayload && (
        <ExportReportModal
          payload={exportPayload}
          onClose={() => setExportPayload(null)}
          onNotify={notify}
        />
      )}
    </div>
  );
};

