import { ReactNode } from 'react';

type CardTone = 'neutral' | 'income' | 'expense' | 'accent';

interface SummaryCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  tone?: CardTone;
}

const TONE_ICON_STYLES: Record<CardTone, string> = {
  neutral:
    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  income:
    'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/70 dark:text-emerald-400',
  expense:
    'bg-rose-50 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400',
  accent:
    'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400',
};

const TONE_VALUE_STYLES: Record<CardTone, string> = {
  neutral: 'text-slate-900 dark:text-slate-100',
  income: 'text-emerald-600 dark:text-emerald-400',
  expense: 'text-rose-600 dark:text-rose-400',
  accent: 'text-indigo-600 dark:text-indigo-400',
};

export function SummaryCard({
  title,
  value,
  subtitle,
  icon,
  tone = 'neutral',
}: SummaryCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <p
            className={`mt-2 truncate text-2xl font-bold tracking-tight ${TONE_VALUE_STYLES[tone]}`}
          >
            {value}
          </p>
          {subtitle ? (
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          ) : null}
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${TONE_ICON_STYLES[tone]}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}
