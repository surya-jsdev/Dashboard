interface LoadingSpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-5 w-5 border-2',
  md: 'h-8 w-8 border-[3px]',
  lg: 'h-11 w-11 border-4',
};

export function LoadingSpinner({
  label = 'Loading...',
  size = 'md',
}: LoadingSpinnerProps) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 py-10"
      role="status"
      aria-live="polite"
    >
      <div
        className={`${SIZE_CLASSES[size]} animate-spin rounded-full border-slate-200 border-t-emerald-600 dark:border-slate-700 dark:border-t-emerald-400`}
      />
      {label ? (
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
      ) : null}
    </div>
  );
}
