import { type ReactNode } from 'react';

const COL_SPAN: Record<number, string> = {
  1: 'col-span-1',
  2: 'col-span-2',
  3: 'col-span-3',
  4: 'col-span-4',
  5: 'col-span-5',
  6: 'col-span-6',
  7: 'col-span-7',
  8: 'col-span-8',
  9: 'col-span-9',
  10: 'col-span-10',
  11: 'col-span-11',
  12: 'col-span-12',
};

const LG_COL_SPAN: Record<number, string> = {
  1: 'lg:col-span-1',
  2: 'lg:col-span-2',
  3: 'lg:col-span-3',
  4: 'lg:col-span-4',
  5: 'lg:col-span-5',
  6: 'lg:col-span-6',
  7: 'lg:col-span-7',
  8: 'lg:col-span-8',
  9: 'lg:col-span-9',
  10: 'lg:col-span-10',
  11: 'lg:col-span-11',
  12: 'lg:col-span-12',
};

interface GridShellProps {
  children: ReactNode;
  className?: string;
}

export function GridShell({ children, className = '' }: GridShellProps) {
  return (
    <main
      className={`mx-auto grid w-full max-w-7xl grid-cols-1 gap-5 px-4 py-6 sm:gap-6 sm:px-6 sm:py-8 lg:grid-cols-12 lg:px-8 ${className}`}
    >
      {children}
    </main>
  );
}

interface PanelProps {
  children: ReactNode;
  className?: string;
  span?: number;
  lgSpan?: number;
  bare?: boolean;
}

export function Panel({ children, className = '', span = 1, lgSpan = 4, bare = false }: PanelProps) {
  const classes = [
    COL_SPAN[span] ?? COL_SPAN[1],
    LG_COL_SPAN[lgSpan] ?? LG_COL_SPAN[4],
    'min-w-0',
    bare ? '' : 'card',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (bare) {
    return <div className={classes}>{children}</div>;
  }

  return <section className={classes}>{children}</section>;
}
