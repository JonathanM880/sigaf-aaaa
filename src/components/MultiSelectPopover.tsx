import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check, Plus } from 'lucide-react';

interface MultiSelectPopoverProps {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  allowCustom?: boolean;
  customPlaceholder?: string;
  compactLabels?: boolean;
}

export const MultiSelectPopover: React.FC<MultiSelectPopoverProps> = ({
  options,
  selected,
  onChange,
  placeholder = 'Seleccionar...',
  disabled = false,
  allowCustom = false,
  customPlaceholder = 'Agregar otro...',
  compactLabels = false,
}) => {
  const [open, setOpen] = useState(false);
  const [customVal, setCustomVal] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const toggleOption = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter((x) => x !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  const addCustom = () => {
    const trimmed = customVal.trim();
    if (!trimmed) return;
    if (!selected.includes(trimmed)) {
      onChange([...selected, trimmed]);
    }
    setCustomVal('');
  };

  const allOptions = Array.from(new Set([...options, ...selected]));

  return (
    <div ref={wrapperRef} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((v) => !v)}
        className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs flex items-start justify-between gap-2 transition-colors ${
          disabled
            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
            : selected.length === 0
            ? 'bg-white border-slate-200 text-slate-500 hover:border-slate-400'
            : 'bg-white border-slate-200 text-slate-900 hover:border-[#1E3A5F]/60'
        }`}
      >
        <div className="flex-1 min-w-0 leading-relaxed whitespace-normal">
          {selected.length === 0 ? (
            <span>{disabled ? '—' : placeholder}</span>
          ) : compactLabels ? (
            <div className="flex flex-wrap gap-1">
              {selected.map((s) => (
                <span
                  key={s}
                  className="inline-block px-2 py-0.5 rounded-md bg-[#EEF3F8] text-[#1E3A5F] text-[11px] font-medium whitespace-nowrap"
                >
                  {s}
                </span>
              ))}
            </div>
          ) : (
            <span className="no-char-break">{selected.join('; ')}</span>
          )}
        </div>
        {!disabled && <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />}
      </button>

      {open && !disabled && (
        <div className="absolute left-0 top-full mt-1.5 z-40 w-72 max-h-64 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 space-y-0.5">
          {allOptions.length === 0 && (
            <div className="px-2 py-2 text-xs text-[#6B7280]">Sin opciones disponibles</div>
          )}
          {allOptions.map((opt) => {
            const isChecked = selected.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                onClick={() => toggleOption(opt)}
                className={`w-full text-left px-2 py-1.5 rounded text-xs flex items-start gap-2 hover:bg-[#F3F4F6] ${
                  isChecked ? 'text-[#1E3A5F] font-medium bg-[#EEF3F8]/60' : 'text-[#374151]'
                }`}
              >
                <span
                  className={`mt-0.5 w-3.5 h-3.5 rounded-sm border flex items-center justify-center shrink-0 ${
                    isChecked ? 'bg-[#1E3A5F] border-[#1E3A5F] text-white' : 'border-[#9CA3AF] bg-white'
                  }`}
                >
                  {isChecked && <Check className="w-2.5 h-2.5" />}
                </span>
                <span className="leading-snug no-char-break">{opt}</span>
              </button>
            );
          })}

          {allowCustom && (
            <div className="pt-1.5 mt-1 border-t border-[#E5E7EB] flex items-center gap-1 px-1">
              <input
                type="text"
                value={customVal}
                onChange={(e) => setCustomVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustom();
                  }
                }}
                placeholder={customPlaceholder}
                className="flex-1 min-w-0 px-2 py-1 text-xs border border-[#D1D5DB] rounded focus:outline-none focus:border-[#1E3A5F]"
              />
              <button
                type="button"
                onClick={addCustom}
                className="p-1 rounded bg-[#1E3A5F] text-white hover:bg-[#162C49]"
                title="Agregar"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

