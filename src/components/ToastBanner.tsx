import React from 'react';
import { Check, Info, AlertCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastBanner() {
  const { toast } = useStore();
  if (!toast) return null;

  const palette =
    toast.type === 'error'
      ? 'bg-[#DC2626] border-[#B91C1C] text-white'
      : toast.type === 'info'
      ? 'bg-[#171923] border-[#2E3345] text-white'
      : 'bg-[#0E9F6E] border-[#057A55] text-white';

  const Icon =
    toast.type === 'error' ? AlertCircle : toast.type === 'info' ? Info : Check;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-xl flex items-center gap-2.5 text-sm font-medium max-w-sm page-turn-enter ${palette}`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{toast.message}</span>
    </div>
  );
}
