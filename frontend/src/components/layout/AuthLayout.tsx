import type { ReactNode } from 'react';
import { Brand } from './Brand';
import { ThemeToggle } from './ThemeToggle';

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-bg-primary p-4 sm:p-6">
      <div className="mx-auto flex max-w-6xl justify-between gap-4">
        <Brand />
        <ThemeToggle />
      </div>
      <div className="mx-auto max-w-md pb-12 pt-12 sm:pt-20">
        <div className="mb-7">
          <p className="mb-2 text-sm font-semibold text-primary">Seu espaço de estudos</p>
          <h1 className="text-3xl font-semibold tracking-tight text-text-primary">{title}</h1>
          <p className="mt-2 text-sm text-text-muted">{subtitle}</p>
        </div>
        <div className="rounded-xl border border-border bg-bg-secondary p-5 sm:p-7">{children}</div>
      </div>
    </main>
  );
}
