import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';
import { ArrowLeft, ArrowUpDown, AlertTriangle, Award, Clock, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { COMPONENTS } from '../data/catalogs';
import {
  TeacherStatRow,
  computeTeacherStats,
  formatOneDecimal,
  getComplianceTone,
} from '../utils/octoberWeeks';
import {
  DownloadMenuButton,
  ExportReportModal,
  ExportReportPayload,
  downloadCSV,
} from '../components/ExportReportModal';
import { DocenteMetricsPanel } from '../components/DocenteMetricsPanel';
import { MonthlyPlanTable } from '../components/MonthlyPlanTable';
import { ActivitySummaryTable } from '../components/ActivitySummaryTable';

type SortKey =
  | 'name'
  | 'hoursPct'
  | 'noClassPct'
  | 'discrepancyPct'
  | 'syllabusPct'
  | 'manualPct'
  | 'verifiedPct'
  | 'integralPct';

export const TeacherStatsView: React.FC = () => {
  const { state, notify } = useApp();
  const [dedicationFilter, setDedicationFilter] = useState<'ALL' | 'TC' | 'MT' | 'TP'>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('integralPct');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedCedula, setSelectedCedula] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'metricas' | 'planificacion' | 'resumen'>('metricas');
  const [exportPayload, setExportPayload] = useState<ExportReportPayload | null>(null);

  const docentes = useMemo(
    () => state.users.filter((u) => u.roles.includes('docente')),
    [state.users]
  );

  const allStats = useMemo<TeacherStatRow[]>(
    () =>
      docentes.map((d) =>
        computeTeacherStats(d, state.planningRows, state.verifications, state.parallels)
      ),
    [docentes, state.planningRows, state.verifications, state.parallels]
  );

  // Global KPIs (aggregated across all docentes using fractions, never absolute totals per teacher)
  const globals = useMemo(() => {
    const totalPlanned = allStats.reduce((s, r) => s + r.plannedHours, 0);
    const totalExpected = allStats.reduce((s, r) => s + r.monthlyExpected, 0);
    const hoursPct = totalExpected > 0 ? (totalPlanned / totalExpected) * 100 : 0;

    const totalVerified = allStats.reduce((s, r) => s + r.verifiedCount, 0);
    const totalMatch = allStats.reduce((s, r) => s + r.matchCount, 0);
    const totalDisc = allStats.reduce((s, r) => s + r.discrepancyCount, 0);
    const totalNoClass = allStats.reduce((s, r) => s + r.noClassCount, 0);
    const matchPct = totalVerified > 0 ? (totalMatch / totalVerified) * 100 : 0;
    const issuesCount = totalDisc + totalNoClass;
    const issuesPct = totalVerified > 0 ? (issuesCount / totalVerified) * 100 : 0;

    const totalManFilled = allStats.reduce((s, r) => s + r.manualFilled, 0);
    const totalManTotal = allStats.reduce((s, r) => s + r.manualTotal, 0);
    const manualPct = totalManTotal > 0 ? (totalManFilled / totalManTotal) * 100 : 0;

    return {
      totalPlanned,
      totalExpected,
      hoursPct,
      totalVerified,
      totalMatch,
      matchPct,
      issuesCount,
      issuesPct,
      totalManFilled,
      totalManTotal,
      manualPct,
    };
  }, [allStats]);

  // 3 Alert Cards
  const alerts = useMemo(() => {
    const sortedNoClass = [...allStats].sort(
      (a, b) => b.noClassPct - a.noClassPct || b.verifiedCount - a.verifiedCount
    );
    const sortedDisc = [...allStats].sort(
      (a, b) => b.discrepancyPct - a.discrepancyPct || b.verifiedCount - a.verifiedCount
    );
    const sortedBest = [...allStats].sort((a, b) => b.integralPct - a.integralPct);
    return {
      highestNoClass: sortedNoClass[0],
      highestDiscrepancy: sortedDisc[0],
      bestIntegral: sortedBest[0],
    };
  }, [allStats]);

  // Filtered & Sorted Ranking
  const filteredRanking = useMemo(() => {
    const base =
      dedicationFilter === 'ALL'
        ? allStats
        : allStats.filter((r) => r.dedication === dedicationFilter);

    return [...base].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'name') {
        cmp = a.docente.fullName.localeCompare(b.docente.fullName);
      } else {
        cmp = a[sortKey] - b[sortKey];
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [allStats, dedicationFilter, sortKey, sortDir]);

  // Chart 1: Grouped Bars (% per docente)
  const groupedChartData = useMemo(
    () =>
      allStats.map((s) => ({
        name: s.docente.fullName.split(' ')[0],
        fullName: s.docente.fullName,
        'Cumpl. horas (%)': Math.min(100, s.hoursPct),
        'Tema esperado (%)': s.matchPct,
        'Avance sílabo (%)': s.syllabusPct,
        'Manuales llenos (%)': s.manualPct,
      })),
    [allStats]
  );

  // Chart 2: Horizontal Bars (faculty total hours by component 1–7)
  const facultyComponentData = useMemo(
    () =>
      COMPONENTS.map((c) => {
        const hrs = state.planningRows
          .filter(
            (r) =>
              !r.isHoliday &&
              !r.isPrelectivoPlaceholder &&
              r.componentCode === c.code
          )
          .reduce((sum, r) => sum + (Number(r.hours) || 0), 0);
        return {
          name: c.shortLabel,
          horas: Math.round(hrs * 10) / 10,
          fill: c.color,
        };
      }),
    [state.planningRows]
  );

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const rankingHeaders = [
    'Docente',
    'Dedicación',
    '% Cumpl. (X/Y h)',
    '% Inasistencia (X/Y)',
    '% Discrepancia (X/Y)',
    '% Avance sílabo',
    '% Manuales llenos',
    '% Verificadas',
    'Estado',
  ];

  const rankingRows = filteredRanking.map((r) => [
    r.docente.fullName,
    `${r.dedication} (${r.weeklyExpected} h)`,
    `${formatOneDecimal(r.hoursPct)}% (${formatOneDecimal(r.plannedHours)}/${formatOneDecimal(r.monthlyExpected)} h)`,
    `${formatOneDecimal(r.noClassPct)}% (${r.noClassCount}/${r.verifiedCount})`,
    `${formatOneDecimal(r.discrepancyPct)}% (${r.discrepancyCount}/${r.verifiedCount})`,
    `${formatOneDecimal(r.syllabusPct)}%`,
    `${formatOneDecimal(r.manualPct)}% (${r.manualFilled}/${r.manualTotal})`,
    `${formatOneDecimal(r.verifiedPct)}% (${r.verifiedCount}/${r.totalVerifiableClasses})`,
    r.lowSample ? `${r.statusLabel} · Muestra baja` : r.statusLabel,
  ]);

  const kpiRows = [
    ['% Cumplimiento de horas', `${formatOneDecimal(globals.hoursPct)}%`, `${formatOneDecimal(globals.totalPlanned)}/${formatOneDecimal(globals.totalExpected)} h`],
    ['% Tema esperado', `${formatOneDecimal(globals.matchPct)}%`, `${globals.totalMatch}/${globals.totalVerified}`],
    ['% Discrepancias / inasistencias', `${formatOneDecimal(globals.issuesPct)}%`, `${globals.issuesCount}/${globals.totalVerified}`],
    ['% Campos manuales llenos', `${formatOneDecimal(globals.manualPct)}%`, `${globals.totalManFilled}/${globals.totalManTotal}`],
  ];

  const alertRows = [
    [
      'Mayor % inasistencia',
      alerts.highestNoClass?.docente.fullName || '—',
      `${formatOneDecimal(alerts.highestNoClass?.noClassPct || 0)}% (${alerts.highestNoClass?.noClassCount || 0}/${alerts.highestNoClass?.verifiedCount || 0})`,
    ],
    [
      'Mayor % discrepancia de tema',
      alerts.highestDiscrepancy?.docente.fullName || '—',
      `${formatOneDecimal(alerts.highestDiscrepancy?.discrepancyPct || 0)}% (${alerts.highestDiscrepancy?.discrepancyCount || 0}/${alerts.highestDiscrepancy?.verifiedCount || 0})`,
    ],
    [
      'Mejor % cumplimiento integral',
      alerts.bestIntegral?.docente.fullName || '—',
      `${formatOneDecimal(alerts.bestIntegral?.integralPct || 0)}%`,
    ],
  ];

  // Export handlers
  const exportFullReport = (mode: 'pdf' | 'csv') => {
    const payload: ExportReportPayload = {
      title: 'Estadísticas Docentes — Facultad de Ciencias Administrativas',
      subtitle: `Comparativa porcentual justa por dedicación (TC/MT/TP) · Período ${state.period} (Octubre 2026)`,
      fileNameBase: `Estadisticas_Docentes_FCA_${state.period}`,
      kpis: [
        { label: '% Cumpl. horas', value: `${formatOneDecimal(globals.hoursPct)}%`, note: `${formatOneDecimal(globals.totalPlanned)}/${formatOneDecimal(globals.totalExpected)} h` },
        { label: '% Tema esperado', value: `${formatOneDecimal(globals.matchPct)}%`, note: `${globals.totalMatch}/${globals.totalVerified} verif.` },
        { label: '% Discrep./inasist.', value: `${formatOneDecimal(globals.issuesPct)}%`, note: `${globals.issuesCount}/${globals.totalVerified} verif.` },
        { label: '% Manuales llenos', value: `${formatOneDecimal(globals.manualPct)}%`, note: `${globals.totalManFilled}/${globals.totalManTotal} campos` },
      ],
      tables: [
        { title: 'Alertas Comparativas', headers: ['Indicador', 'Docente', 'Resultado'], rows: alertRows },
        { title: `Ranking de Docentes (Filtro: ${dedicationFilter === 'ALL' ? 'Todos' : dedicationFilter})`, headers: rankingHeaders, rows: rankingRows },
        {
          title: 'Horas Facultad por Componente (1–7)',
          headers: ['Componente', 'Horas Octubre (h)'],
          rows: facultyComponentData.map((d) => [d.name, formatOneDecimal(d.horas)]),
          alignRightCols: [1],
        },
      ],
      footnote: 'Todos los indicadores comparativos se reportan en porcentajes y fracciones (X / Y). Se marca "Muestra baja" cuando existen menos de 3 verificaciones anónimas.',
    };
    if (mode === 'pdf') setExportPayload(payload);
    else {
      downloadCSV(payload.fileNameBase, rankingHeaders, rankingRows);
      notify(`Archivo ${payload.fileNameBase}.csv descargado.`);
    }
  };

  const exportBlock = (
    title: string,
    fileBase: string,
    headers: string[],
    rows: (string | number)[][],
    mode: 'pdf' | 'csv'
  ) => {
    if (mode === 'pdf') {
      setExportPayload({
        title,
        subtitle: `Bloque individual · Estadísticas Docentes FCA · Período ${state.period}`,
        fileNameBase: fileBase,
        tables: [{ title, headers, rows }],
        footnote: 'Datos agregados y anónimos. Cero identidad de estudiantes.',
      });
    } else {
      downloadCSV(fileBase, headers, rows);
      notify(`Archivo ${fileBase}.csv descargado.`);
    }
  };

  // Drill-down: Read-only individual teacher sheet (Métricas / Planificación / Resumen)
  const selectedDocente = docentes.find((d) => d.cedula === selectedCedula) || null;
  if (selectedDocente) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div>
          <button
            type="button"
            onClick={() => setSelectedCedula(null)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563] hover:text-[#1E3A5F] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Volver a Estadísticas Docentes
          </button>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-semibold text-[#111827]">{selectedDocente.fullName}</h1>
              <p className="text-xs text-[#4B5563] mt-0.5">
                C.C. {selectedDocente.cedula} · {selectedDocente.email} ·{' '}
                {selectedDocente.dedication || 'TC'} ({selectedDocente.weeklyHours || 40} h/sem) · Solo lectura
              </p>
            </div>
            <div className="inline-flex p-0.5 bg-[#E5E7EB]/70 rounded-lg">
              {[
                { id: 'metricas', label: 'Métricas' },
                { id: 'planificacion', label: 'Planificación (solo lectura)' },
                { id: 'resumen', label: 'Resumen de Actividades' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id as typeof detailTab)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    detailTab === t.id
                      ? 'bg-white text-[#111827] shadow-sm'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {detailTab === 'metricas' && <DocenteMetricsPanel docenteCedula={selectedDocente.cedula} />}
        {detailTab === 'planificacion' && (
          <MonthlyPlanTable docenteCedula={selectedDocente.cedula} readOnly />
        )}
        {detailTab === 'resumen' && (
          <ActivitySummaryTable docenteCedula={selectedDocente.cedula} readOnly />
        )}
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#111827]">Estadísticas Docentes</h1>
          <p className="text-sm text-[#4B5563] mt-0.5">
            Comparativa porcentual justa entre TC (40 h), MT (20 h) y TP (12 h). Datos anónimos y en solo lectura.
          </p>
        </div>

        <DownloadMenuButton
          label="Descargar Reporte"
          onExportPdf={() => exportFullReport('pdf')}
          onExportCsv={() => exportFullReport('csv')}
        />
      </div>

      {/* Block 1: 4 Global KPIs */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
            Indicadores globales (Octubre 2026)
          </h2>
          <DownloadMenuButton
            compact
            onExportPdf={() =>
              exportBlock('Indicadores Globales FCA', 'KPIs_Globales_FCA', ['Indicador', 'Valor', 'Fracción'], kpiRows, 'pdf')
            }
            onExportCsv={() =>
              exportBlock('Indicadores Globales FCA', 'KPIs_Globales_FCA', ['Indicador', 'Valor', 'Fracción'], kpiRows, 'csv')
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="card-surface p-5">
            <div className="text-xs font-medium text-[#4B5563]">% cumplimiento horas</div>
            <div className="text-2xl font-semibold text-[#111827] mt-1.5">
              {formatOneDecimal(globals.hoursPct)}%
            </div>
            <div className="text-xs text-[#6B7280] mt-1 font-mono">
              ({formatOneDecimal(globals.totalPlanned)} / {formatOneDecimal(globals.totalExpected)} h)
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="text-xs font-medium text-[#4B5563]">% tema esperado</div>
            <div className="text-2xl font-semibold text-[#111827] mt-1.5">
              {formatOneDecimal(globals.matchPct)}%
            </div>
            <div className="text-xs text-[#6B7280] mt-1 inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              ({globals.totalMatch} / {globals.totalVerified} verificadas)
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="text-xs font-medium text-[#4B5563]">% discrepancias / inasistencias</div>
            <div className="text-2xl font-semibold text-[#111827] mt-1.5">
              {formatOneDecimal(globals.issuesPct)}%
            </div>
            <div className="text-xs text-[#6B7280] mt-1 font-mono">
              ({globals.issuesCount} / {globals.totalVerified} verificadas)
            </div>
          </div>

          <div className="card-surface p-5">
            <div className="text-xs font-medium text-[#4B5563]">% campos manuales llenos</div>
            <div className="text-2xl font-semibold text-[#111827] mt-1.5">
              {formatOneDecimal(globals.manualPct)}%
            </div>
            <div className="text-xs text-[#6B7280] mt-1 font-mono">
              ({globals.totalManFilled} / {globals.totalManTotal} campos)
            </div>
          </div>
        </div>
      </section>

      {/* Block 2: 3 Alert Cards */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#4B5563]">
            Alertas de seguimiento
          </h2>
          <DownloadMenuButton
            compact
            onExportPdf={() =>
              exportBlock('Alertas de Seguimiento FCA', 'Alertas_Docentes_FCA', ['Indicador', 'Docente', 'Resultado'], alertRows, 'pdf')
            }
            onExportCsv={() =>
              exportBlock('Alertas de Seguimiento FCA', 'Alertas_Docentes_FCA', ['Indicador', 'Docente', 'Resultado'], alertRows, 'csv')
            }
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card-surface p-4 border-l-4 border-l-red-600 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-xs text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Clock className="w-3.5 h-3.5 text-red-600" />
                Mayor % inasistencia
              </span>
              {alerts.highestNoClass?.lowSample && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  Muestra baja
                </span>
              )}
            </div>
            <div className="text-sm font-semibold text-[#111827]">
              {alerts.highestNoClass?.docente.fullName || '—'}
            </div>
            <div className="text-xs font-mono text-red-700 font-semibold">
              {formatOneDecimal(alerts.highestNoClass?.noClassPct || 0)}% (
              {alerts.highestNoClass?.noClassCount || 0} / {alerts.highestNoClass?.verifiedCount || 0})
            </div>
          </div>

          <div className="card-surface p-4 border-l-4 border-l-amber-600 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-xs text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                Mayor % discrepancia de tema
              </span>
              {alerts.highestDiscrepancy?.lowSample && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  Muestra baja
                </span>
              )}
            </div>
            <div className="text-sm font-semibold text-[#111827]">
              {alerts.highestDiscrepancy?.docente.fullName || '—'}
            </div>
            <div className="text-xs font-mono text-amber-800 font-semibold">
              {formatOneDecimal(alerts.highestDiscrepancy?.discrepancyPct || 0)}% (
              {alerts.highestDiscrepancy?.discrepancyCount || 0} /{' '}
              {alerts.highestDiscrepancy?.verifiedCount || 0})
            </div>
          </div>

          <div className="card-surface p-4 border-l-4 border-l-emerald-600 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between text-xs text-[#4B5563]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Award className="w-3.5 h-3.5 text-emerald-600" />
                Mejor % cumplimiento integral
              </span>
              {alerts.bestIntegral?.lowSample && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  Muestra baja
                </span>
              )}
            </div>
            <div className="text-sm font-semibold text-[#111827]">
              {alerts.bestIntegral?.docente.fullName || '—'}
            </div>
            <div className="text-xs font-mono text-emerald-700 font-semibold">
              {formatOneDecimal(alerts.bestIntegral?.integralPct || 0)}% integral
            </div>
          </div>
        </div>
      </section>

      {/* Block 3: Sortable & Filterable Ranking Table */}
      <section className="card-surface overflow-hidden">
        <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">Ranking de Docentes</h2>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Haz clic en un docente para abrir su ficha individual (métricas, planificación y resumen en solo lectura).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex p-0.5 bg-[#E5E7EB]/70 rounded-lg text-xs">
              {(['ALL', 'TC', 'MT', 'TP'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDedicationFilter(opt)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    dedicationFilter === opt
                      ? 'bg-white text-[#111827] shadow-sm'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {opt === 'ALL' ? 'Todos' : opt}
                </button>
              ))}
            </div>

            <DownloadMenuButton
              compact
              onExportPdf={() =>
                exportBlock(
                  `Ranking de Docentes (${dedicationFilter === 'ALL' ? 'Todos' : dedicationFilter})`,
                  `Ranking_Docentes_${dedicationFilter}`,
                  rankingHeaders,
                  rankingRows,
                  'pdf'
                )
              }
              onExportCsv={() =>
                exportBlock(
                  `Ranking de Docentes (${dedicationFilter === 'ALL' ? 'Todos' : dedicationFilter})`,
                  `Ranking_Docentes_${dedicationFilter}`,
                  rankingHeaders,
                  rankingRows,
                  'csv'
                )
              }
            />
          </div>
        </div>

        <div className="overflow-x-auto table-scroll">
          <table className="w-full text-xs">
            <thead className="bg-white border-b border-[#E5E7EB] text-left text-[#4B5563]">
              <tr>
                {[
                  { key: 'name', label: 'Docente' },
                  { key: null, label: 'Dedicación' },
                  { key: 'hoursPct', label: '% Cumpl. (X/Y h)' },
                  { key: 'noClassPct', label: '% Inasistencia (X/Y)' },
                  { key: 'discrepancyPct', label: '% Discrepancia (X/Y)' },
                  { key: 'syllabusPct', label: '% Avance sílabo' },
                  { key: 'manualPct', label: '% Manuales llenos' },
                  { key: 'verifiedPct', label: '% Verificadas' },
                  { key: 'integralPct', label: 'Estado' },
                ].map((col, idx) => (
                  <th key={idx} className="px-4 py-3 font-semibold whitespace-nowrap">
                    {col.key ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key as SortKey)}
                        className="inline-flex items-center gap-1 hover:text-[#1E3A5F]"
                      >
                        <span>{col.label}</span>
                        <ArrowUpDown className="w-3 h-3 text-[#9CA3AF]" />
                      </button>
                    ) : (
                      col.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB]">
              {filteredRanking.map((r) => {
                const tone = getComplianceTone(r.hoursPct);
                const hrsCls =
                  tone === 'green'
                    ? 'text-emerald-700'
                    : tone === 'yellow'
                    ? 'text-amber-700'
                    : 'text-red-700';

                return (
                  <tr
                    key={r.docente.cedula}
                    onClick={() => {
                      setSelectedCedula(r.docente.cedula);
                      setDetailTab('metricas');
                    }}
                    className="cursor-pointer hover:bg-[#F9FAFB] transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="font-semibold text-[#111827]">{r.docente.fullName}</div>
                      <div className="text-[11px] font-mono text-[#6B7280]">{r.docente.cedula}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-[#374151]">
                      {r.dedication} ({r.weeklyExpected} h)
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono">
                      <span className={`font-semibold ${hrsCls}`}>
                        {formatOneDecimal(r.hoursPct)}%
                      </span>{' '}
                      <span className="text-[#6B7280]">
                        ({formatOneDecimal(r.plannedHours)}/{formatOneDecimal(r.monthlyExpected)} h)
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[#374151]">
                      <span className={r.noClassCount > 0 ? 'text-red-700 font-semibold' : ''}>
                        {formatOneDecimal(r.noClassPct)}%
                      </span>{' '}
                      <span className="text-[#6B7280]">
                        ({r.noClassCount}/{r.verifiedCount})
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[#374151]">
                      <span className={r.discrepancyCount > 0 ? 'text-amber-700 font-semibold' : ''}>
                        {formatOneDecimal(r.discrepancyPct)}%
                      </span>{' '}
                      <span className="text-[#6B7280]">
                        ({r.discrepancyCount}/{r.verifiedCount})
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[#111827]">
                      {formatOneDecimal(r.syllabusPct)}%
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[#374151]">
                      {formatOneDecimal(r.manualPct)}%{' '}
                      <span className="text-[#6B7280]">
                        ({r.manualFilled}/{r.manualTotal})
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-[#374151]">
                      {formatOneDecimal(r.verifiedPct)}%{' '}
                      <span className="text-[#6B7280]">
                        ({r.verifiedCount}/{r.totalVerifiableClasses})
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-medium ${
                            r.statusLabel === 'Al día'
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                              : r.statusLabel === 'Atención'
                              ? 'bg-red-50 border-red-200 text-red-800'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}
                        >
                          {r.statusLabel}
                        </span>
                        {r.lowSample && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-medium text-slate-600">
                            Muestra baja
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Block 4: 2 Recharts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Grouped Bars (% per docente) */}
        <div className="card-surface p-5">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                Comparativa porcentual por docente
              </h3>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Cumplimiento, tema esperado, avance sílabo y campos manuales (%)
              </p>
            </div>
            <DownloadMenuButton
              compact
              onExportPdf={() =>
                exportBlock(
                  'Comparativa Porcentual por Docente',
                  'Comparativa_Docentes_Porcentaje',
                  ['Docente', 'Cumpl. horas (%)', 'Tema esperado (%)', 'Avance sílabo (%)', 'Manuales llenos (%)'],
                  groupedChartData.map((d) => [
                    d.fullName,
                    formatOneDecimal(d['Cumpl. horas (%)']),
                    formatOneDecimal(d['Tema esperado (%)']),
                    formatOneDecimal(d['Avance sílabo (%)']),
                    formatOneDecimal(d['Manuales llenos (%)']),
                  ]),
                  'pdf'
                )
              }
              onExportCsv={() =>
                exportBlock(
                  'Comparativa Porcentual por Docente',
                  'Comparativa_Docentes_Porcentaje',
                  ['Docente', 'Cumpl. horas (%)', 'Tema esperado (%)', 'Avance sílabo (%)', 'Manuales llenos (%)'],
                  groupedChartData.map((d) => [
                    d.fullName,
                    formatOneDecimal(d['Cumpl. horas (%)']),
                    formatOneDecimal(d['Tema esperado (%)']),
                    formatOneDecimal(d['Avance sílabo (%)']),
                    formatOneDecimal(d['Manuales llenos (%)']),
                  ]),
                  'csv'
                )
              }
            />
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={groupedChartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#374151' }} />
                <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 11, fill: '#4B5563' }} />
                <Tooltip
                  formatter={(v: number) => [`${formatOneDecimal(v)}%`]}
                  contentStyle={{ borderRadius: '6px', border: '1px solid #E5E7EB', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Cumpl. horas (%)" fill="#1E3A5F" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Tema esperado (%)" fill="#059669" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Avance sílabo (%)" fill="#475569" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Manuales llenos (%)" fill="#94A3B8" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Horizontal Bars (Faculty hours by component 1–7) */}
        <div className="card-surface p-5">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                Horas de la facultad por componente (1–7)
              </h3>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Suma consolidada de todos los docentes en Octubre 2026
              </p>
            </div>
            <DownloadMenuButton
              compact
              onExportPdf={() =>
                exportBlock(
                  'Horas Facultad por Componente (1–7)',
                  'Horas_Facultad_Componentes',
                  ['Componente', 'Horas Octubre (h)'],
                  facultyComponentData.map((d) => [d.name, formatOneDecimal(d.horas)]),
                  'pdf'
                )
              }
              onExportCsv={() =>
                exportBlock(
                  'Horas Facultad por Componente (1–7)',
                  'Horas_Facultad_Componentes',
                  ['Componente', 'Horas Octubre (h)'],
                  facultyComponentData.map((d) => [d.name, formatOneDecimal(d.horas)]),
                  'csv'
                )
              }
            />
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={facultyComponentData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#4B5563' }} unit=" h" />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={122}
                  tick={{ fontSize: 11, fill: '#374151' }}
                />
                <Tooltip
                  formatter={(v: number) => [`${formatOneDecimal(v)} h`, 'Horas']}
                  contentStyle={{ borderRadius: '6px', border: '1px solid #E5E7EB', fontSize: '12px' }}
                />
                <Bar dataKey="horas" radius={[0, 4, 4, 0]} barSize={22}>
                  {facultyComponentData.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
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

