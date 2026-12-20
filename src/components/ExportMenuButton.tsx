import React, { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';

interface ExportMenuButtonProps {
  label?: string;
  onExportCSV: () => void;
  onExportPDF: () => void;
  compact?: boolean;
  align?: 'left' | 'right';
}

export const ExportMenuButton: React.FC<ExportMenuButtonProps> = ({
  label = 'Descargar',
  onExportCSV,
  onExportPDF,
  compact = true,
  align = 'right',
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={
          compact
            ? 'h-7 px-2 rounded-md border border-[#E5E7EB] bg-white text-[11px] font-medium text-[#374151] hover:bg-[#F9FAFB] hover:border-[#D1D5DB] inline-flex items-center gap-1 transition-colors'
            : 'btn-secondary h-8 px-3'
        }
        title="Descargar PDF o CSV"
      >
        <Download className="w-3.5 h-3.5 text-[#1E3A5F]" />
        <span>{label}</span>
      </button>

      {open && (
        <div
          className={`absolute top-full mt-1 z-40 w-44 bg-white border border-[#E5E7EB] rounded-lg shadow-lg py-1 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onExportPDF();
            }}
            className="w-full text-left px-3 py-2 text-xs text-[#111827] hover:bg-[#F3F4F6] flex items-center gap-2"
          >
            <Printer className="w-3.5 h-3.5 text-[#1E3A5F]" />
            <span>Imprimir / PDF</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onExportCSV();
            }}
            className="w-full text-left px-3 py-2 text-xs text-[#111827] hover:bg-[#F3F4F6] flex items-center gap-2"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#0F766E]" />
            <span>Descargar CSV</span>
          </button>
        </div>
      )}
    </div>
  );
};
