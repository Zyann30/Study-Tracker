import type { ElementType, ReactNode } from 'react';

interface PageHeaderProps {
  eyebrow: string;
  eyebrowIcon: ElementType;
  title: string;
  description: string;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  eyebrowIcon: EyebrowIcon,
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <header className="col-span-1 flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between lg:col-span-12">
      <div className="min-w-0">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-700 dark:text-sage-400">
          <EyebrowIcon className="h-3.5 w-3.5" />
          {eyebrow}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
          {title}
        </h1>
        <p className="mt-1.5 max-w-xl text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}
