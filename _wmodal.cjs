const fs=require('fs');
const p='C:/Users/user/Downloads/sigaf beta 1/src/components/ExportReportModal.tsx';
const content = `import React, { useRef } from 'react';
import { X, Printer, FileSpreadsheet } from 'lucide-react';
import { downloadCSV } from '../utils/exportUtils';

export interface ExportReportPayload {
  title: string;
  subtitle?: string;
  fileNameBase: string;
  metaLines: { label: string; value: string }[];
  kpis?: { label: string; value: string; note?: string }[];
  tables: { title: string; headers: string[]; rows: (string | number)[][]; alignRightCols?: number[] }[];
  footnote?: string;
  showSignature?: boolean;
  signatureName?: string;
  signatureSubtitle?: string;
}

export { downloadCSV };

function escapeHtml(s: string) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

export const ExportReportModal: React.FC<{ payload: ExportReportPayload | null; onClose: () => void; }> = ({ payload, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  if (!payload) return null;

  const handlePrint = () => {
    const html = ref.current?.innerHTML || '';
    const win = window.open('', '_blank', 'width=1100,height=800');
    if (!win) return;
    win.document.write(`<!doctype html><html><head><meta charset="utf-8"/><title>${escapeHtml(payload.title)}</title>
      <style>
        body{font-family:Inter,Arial,sans-serif;color:#111827;margin:24px;font-size:12px;}
        h1{font-size:18px;margin:0;color:#1E3A5F;} h2{font-size:13px;margin:18px 0 6px;color:#1E3A5F;}
        .meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px 16px;margin:12px 0;padding:10px 12px;background:#F9FAFB;border:1px solid #E5E7EB;border-radius:8px;}
        .meta div span{color:#6B7280;} .kpis{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0;}
        .kpi{border:1px solid #E5E7EB;border-radius:8px;padding:8px 12px;min-width:140px;background:#fff;}
        .kpi .l{font-size:10px;color:#6B7280;text-transform:uppercase;letter-spacing:.04em;} .kpi .v{font-size:16px;font-weight:700;color:#111827;margin-top:2px;}
        table{width:100%;border-collapse:collapse;margin-top:6px;font-size:11px;} th,td{border:1px solid #D1D5DB;padding:6px 8px;vertical-align:top;}
        th{background:#1E3A5F;color:#fff;text-align:left;font-weight:600;} .r{text-align:right;} .foot{margin-top:10px;color:#4B5563;font-size:11px;}
        .sig{margin-top:40px;max-width:280px;text-align:center;} .sig .line{border-top:1px solid #111827;padding-top:6px;font-weight:600;}
        @media print{body{margin:10mm;}}
      </style></head><body>${html}</body></html>`);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 300);
  };

  const handleCsv = () => {
    // download the first table as CSV (main one) and also others
    payload.tables.forEach((t, idx) => {
      const name = payload.tables.length > 1 ? \`\${payload.fileNameBase}_\${idx + 1}\` : payload.fileNameBase;
      downloadCSV(name + '.csv', t.headers, t.rows);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] p-4" onClick={onClose}>
      <div className="w-full max-w-5xl max-h-[92vh] bg-white rounded-xl border border-[#E5E7EB] shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="px-5 py-3.5 bg-[#F9FAFB] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">Vista previa — {payload.title}</h3>
            <p className="text-[11px] text-[#6B7280] mt-0.5">Descarga en CSV o imprime / guarda como PDF (formato sobrio institucional).</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleCsv} className="btn-secondary h-8 px-3"><FileSpreadsheet className="w-3.5 h-3.5 text-[#0F766E]" />Descargar CSV</button>
            <button type="button" onClick={handlePrint} className="btn-primary h-8 px-3.5"><Printer className="w-3.5 h-3.5" />Imprimir / Guardar PDF</button>
            <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#111827] hover:bg-[#E5E7EB]/60" aria-label="Cerrar"><X className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          <div ref={ref} className="space-y-4 text-xs text-[#111827]">
            <div className="border border-[#E5E7EB] rounded-lg p-4 bg-[#F9FAFB]">
              <div className="text-[11px] text-[#6B7280]">Universidad Central del Ecuador · Facultad de Ciencias Administrativas</div>
              <h1 className="text-lg font-bold text-[#1E3A5F] mt-1">{payload.title}</h1>
              {payload.subtitle && <div className="text-[11px] text-[#4B5563] mt-1">{payload.subtitle}</div>}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-1.5 mt-3 text-[11px]">
                {payload.metaLines.map((m) => (
                  <div key={m.label}><span className="text-[#6B7280]">{m.label}:</span> <strong className="text-[#111827]">{m.value}</strong></div>
                ))}
              </div>
            </div>

            {payload.kpis && payload.kpis.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {payload.kpis.map((k) => (
                  <div key={k.label} className="border border-[#E5E7EB] rounded-lg px-4 py-3 min-w-[150px] bg-white">
                    <div className="text-[10px] uppercase tracking-wide text-[#6B7280] font-semibold">{k.label}</div>
                    <div className="text-lg font-bold text-[#111827] mt-1">{k.value}</div>
                    {k.note && <div className="text-[10px] text-[#6B7280] mt-0.5">{k.note}</div>}
                  </div>
                ))}
              </div>
            )}

            {payload.tables.map((t, ti) => (
              <div key={ti}>
                <h2 className="text-xs font-semibold text-[#1E3A5F] mb-1.5">{t.title}</h2>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-[#D1D5DB] text-[11px]">
                    <thead>
                      <tr className="bg-[#1E3A5F] text-white">
                        {t.headers.map((h, i) => <th key={i} className={\`px-2.5 py-2 border border-[#1E3A5F] \${t.alignRightCols?.includes(i) ? 'text-right' : 'text-left'}\`}>{h}</th>)}
                      </tr>
                    </thead>
                    <tbody>
                      {t.rows.map((row, ri) => (
                        <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-[#F9FAFB]'}>
                          {row.map((cell, ci) => <td key={ci} className={\`px-2.5 py-1.5 border border-[#D1D5DB] \${t.alignRightCols?.includes(ci) ? 'text-right font-mono' : ''}\`}>{String(cell ?? '')}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {payload.footnote && <div className="text-[11px] text-[#4B5563]">{payload.footnote}</div>}
            {payload.showSignature && (
              <div className="pt-10 max-w-[280px] text-center">
                <div className="border-t border-[#111827] pt-2 font-semibold text-[#111827]">{payload.signatureName || '____________________________'}</div>
                <div className="text-[11px] text-[#4B5563] mt-0.5">{payload.signatureSubtitle || 'Firma del Docente'}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
`;
fs.writeFileSync(p, content, 'utf8');
console.log('ok');
