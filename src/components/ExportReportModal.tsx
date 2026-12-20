import React, { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, FileText, Printer, X, ChevronDown } from 'lucide-react';

export interface ExportTableSection {
  title: string;
  headers: string[];
  rows: (string | number)[][];
  alignRightCols?: number[];
}

export interface ExportReportPayload {
  title: string;
  subtitle: string;
  fileNameBase: string;
  metaLines?: { label: string; value: string }[];
  kpis?: { label: string; value: string; note?: string }[];
  tables: ExportTableSection[];
  footnote?: string;
  showSignature?: boolean;
  signatureName?: string;
  signatureSubtitle?: string;
}

export function downloadCSV(
  fileNameBase: string,
  headers: string[],
  rows: (string | number)[][]
): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",;\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvBody = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ].join('\r\n');
  // UTF-8 BOM for clean accent display in Excel
  const blob = new Blob(['\uFEFF' + csvBody], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileNameBase}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadPayloadAsCSV(payload: ExportReportPayload): void {
  const combinedHeaders: string[] = [];
  const combinedRows: (string | number)[][] = [];

  if (payload.tables.length === 1) {
    downloadCSV(payload.fileNameBase, payload.tables[0].headers, payload.tables[0].rows);
    return;
  }

  combinedHeaders.push('Sección', 'Columna 1', 'Columna 2', 'Columna 3', 'Columna 4', 'Columna 5', 'Columna 6', 'Columna 7', 'Columna 8', 'Columna 9');
  if (payload.kpis && payload.kpis.length > 0) {
    payload.kpis.forEach((k) => {
      combinedRows.push(['KPI', k.label, k.value, k.note || '']);
    });
  }
  payload.tables.forEach((t) => {
    combinedRows.push([t.title, ...t.headers]);
    t.rows.forEach((r) => combinedRows.push([t.title, ...r]));
  });
  downloadCSV(payload.fileNameBase, combinedHeaders, combinedRows);
}

interface ExportReportModalProps {
  payload: ExportReportPayload;
  onClose: () => void;
  onNotify: (msg: string, tone?: 'success' | 'info' | 'warning') => void;
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  payload,
  onClose,
  onNotify,
}) => {
  const handlePrint = () => {
    onNotify('Abriendo diálogo de impresión / guardar como PDF.', 'info');
    setTimeout(() => window.print(), 120);
  };

  const handleCsv = () => {
    downloadPayloadAsCSV(payload);
    onNotify(`Archivo ${payload.fileNameBase}.csv descargado.`);
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4 print:p-0 print:bg-white print:static"
      onClick={onClose}
    >
      <div
        className="print-area w-full max-w-4xl max-h-[90vh] bg-white rounded-xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden print:max-w-none print:max-h-none print:border-0 print:shadow-none print:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header (hidden when printing) */}
        <div className="no-print px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-[#1E3A5F] shrink-0" />
            <span className="text-sm font-semibold text-slate-900 truncate">
              Vista previa imprimible — {payload.title}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={handleCsv} className="btn-secondary h-8">
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#1E3A5F]" />
              Descargar CSV
            </button>
            <button type="button" onClick={handlePrint} className="btn-primary h-8">
              <Printer className="w-3.5 h-3.5" />
              Imprimir / Guardar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6 text-slate-900 print:overflow-visible print:p-0">
          {/* Sober UCE Institutional Header */}
          <div className="border-b-2 border-[#1E3A5F] pb-4 flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[11px] font-semibold tracking-wider uppercase text-[#1E3A5F]">
                Universidad Central del Ecuador · Facultad de Ciencias Administrativas
              </div>
              <h2 className="text-lg font-semibold text-slate-900">{payload.title}</h2>
              <p className="text-xs text-slate-600">{payload.subtitle}</p>
            </div>
            <div className="text-right text-[11px] text-slate-500 space-y-0.5 shrink-0">
              <div className="font-mono font-semibold text-slate-700">SIGAD · FCA</div>
              <div>Generado: {new Date().toLocaleDateString('es-EC')}</div>
              <div>Información agregada · Sin identidad estudiantil</div>
            </div>
          </div>

          {payload.metaLines && payload.metaLines.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3.5">
              {payload.metaLines.map((m) => (
                <div key={m.label}>
                  <span className="text-slate-500">{m.label}: </span>
                  <span className="font-semibold text-slate-900">{m.value}</span>
                </div>
              ))}
            </div>
          )}

          {payload.kpis && payload.kpis.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {payload.kpis.map((k) => (
                <div key={k.label} className="border border-slate-200 rounded-lg p-3 bg-white">
                  <div className="text-[11px] text-slate-500">{k.label}</div>
                  <div className="text-base font-semibold text-slate-900 mt-0.5">{k.value}</div>
                  {k.note && <div className="text-[10px] text-slate-500 mt-0.5">{k.note}</div>}
                </div>
              ))}
            </div>
          )}

          {payload.tables.map((tbl, tIdx) => (
            <div key={tIdx} className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#1E3A5F]">
                {tbl.title}
              </h3>
              <div className="overflow-x-auto border border-slate-300 rounded-md">
                <table className="w-full text-[11px] border-collapse">
                  <thead className="bg-[#1E3A5F] text-white">
                    <tr>
                      {tbl.headers.map((h, i) => (
                        <th
                          key={i}
                          className={`px-2.5 py-2 font-semibold border-r last:border-r-0 border-white/15 whitespace-nowrap ${
                            tbl.alignRightCols?.includes(i) ? 'text-right' : 'text-left'
                          }`}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {tbl.rows.map((r, rIdx) => (
                      <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                        {r.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-2.5 py-1.5 border-r last:border-r-0 border-slate-200 ${
                              tbl.alignRightCols?.includes(cIdx) ? 'text-right font-mono' : 'text-left'
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          {payload.footnote && (
            <p className="text-[11px] text-slate-500 border-t border-slate-200 pt-3">
              {payload.footnote}
            </p>
          )}

          {payload.showSignature && (
            <div className="pt-12 pb-2 flex justify-center">
              <div className="w-64 text-center border-t border-slate-700 pt-2">
                <div className="text-xs font-semibold text-slate-900">
                  {payload.signatureName || 'Docente Responsable'}
                </div>
                <div className="text-[11px] text-slate-500">
                  {payload.signatureSubtitle || 'Firma del Docente'}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface DownloadMenuButtonProps {
  label?: string;
  compact?: boolean;
  onExportPdf: () => void;
  onExportCsv: () => void;
}

export const DownloadMenuButton: React.FC<DownloadMenuButtonProps> = ({
  label = 'Descargar',
  compact = false,
  onExportPdf,
  onExportCsv,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block no-print">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={
          compact
            ? 'inline-flex items-center gap-1 px-2 py-1 rounded-md border border-slate-200 bg-white text-[11px] font-medium text-slate-600 hover:text-[#1E3A5F] hover:border-slate-300 transition-colors'
            : 'btn-secondary h-8'
        }
      >
        <Download className={compact ? 'w-3 h-3' : 'w-3.5 h-3.5 text-[#1E3A5F]'} />
        <span>{label}</span>
        <ChevronDown className={compact ? 'w-2.5 h-2.5 text-slate-400' : 'w-3 h-3 text-slate-400'} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-40 w-40 bg-white border border-slate-200 rounded-lg shadow-lg p-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onExportPdf();
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 text-slate-700"
          >
            <Printer className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>PDF imprimible</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onExportCsv();
            }}
            className="w-full text-left px-2.5 py-1.5 rounded-md hover:bg-slate-50 flex items-center gap-2 text-slate-700"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Archivo CSV</span>
          </button>
        </div>
      )}
    </div>
  );
};

