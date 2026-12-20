import React from 'react';
import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-lg border bg-white shadow-sm text-sm text-[#111827] border-[#E5E7EB]"
        >
          {t.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
          {t.tone === 'info' && <Info className="w-4 h-4 text-[#1E3A5F] shrink-0" />}
          {t.tone === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />}
          <span>{t.text}</span>
        </div>
      ))}
    </div>
  );
};

