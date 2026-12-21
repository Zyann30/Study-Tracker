import { type ReactNode } from 'react';

interface GridShellProps {
  children: ReactNode;
  className?: string;
}

export function GridShell({ children, className }: GridShellProps) {
  return (
    <main
      className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 ${className}`}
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
}

export function Panel({ children, className, span = 1, lgSpan = 4 }: PanelProps) {
  return (
    <section
      className={`card col-span-${span} lg:col-span-${lgSpan} ${className}`}
    >
      {children}
    </section>
  );
}
