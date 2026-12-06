import type { ReactNode } from 'react';
import { Award, BookOpen, Clock } from 'lucide-react';
import { Logo } from './Logo';

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

const features = [
  { icon: BookOpen, label: 'Conteúdo organizado e acessível' },
  { icon: Clock, label: 'Aprenda no seu próprio ritmo' },
  { icon: Award, label: 'Acompanhe suas conquistas' },
];

export const AuthLayout = ({ eyebrow, title, subtitle, children, footer }: AuthLayoutProps) => (
  <div className="grid min-h-screen grid-cols-1 bg-bg-secondary lg:grid-cols-2">
    <a href="#auth-content" className="skip-link">
      Ir para o conteúdo
    </a>

    <main id="auth-content" className="relative flex flex-col px-5 py-8 sm:px-10 lg:px-12">
      <Logo className="mb-10 lg:absolute lg:left-12 lg:top-9 lg:mb-0" />

      <div className="mx-auto flex w-full max-w-[385px] flex-1 flex-col justify-center py-8">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-2.5 text-[33px] font-extrabold leading-tight tracking-[-0.035em] text-text-primary">
          {title}
        </h1>
        <p className="mt-2 text-sm text-text-secondary">{subtitle}</p>
        <div className="mt-7">{children}</div>
      </div>

      {footer && <div className="mx-auto w-full max-w-[385px] pt-4 text-center">{footer}</div>}
    </main>

    <aside
      className="relative hidden overflow-hidden bg-[#171717] p-12 text-white lg:flex lg:items-center lg:justify-center"
      aria-hidden="true"
    >
      <div className="pointer-events-none absolute -right-40 -top-24 h-[600px] w-[600px] rotate-[26deg] rounded-[45%] border border-white/10" />
      <div className="pointer-events-none absolute -bottom-48 -left-44 h-[380px] w-[380px] rotate-[26deg] rounded-[45%] border border-white/10" />

      <div className="relative z-10 w-full max-w-[430px]">
        <span className="inline-flex rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white/80">
          Aprendizado sem limites
        </span>
        <h2 className="mt-6 text-[42px] font-extrabold leading-[1.12] tracking-[-0.04em]">
          Conhecimento que abre novos caminhos.
        </h2>
        <p className="mt-4 text-base text-white/75">
          Uma plataforma pensada para transformar seu tempo de estudo em evolução real.
        </p>

        <div className="mt-8 grid gap-4">
          {features.map(({ icon: Icon, label }) => (
            <div key={label} className="flex items-center gap-3 text-sm text-white/85">
              <span className="grid h-10 w-10 flex-none place-items-center rounded-lg bg-white/10 text-white/75">
                <Icon className="h-5 w-5" />
              </span>
              {label}
            </div>
          ))}
        </div>

        <div className="mt-9 grid h-[155px] place-items-center rounded-xl border border-white/15 bg-white/5">
          <div className="grid justify-items-center gap-2 text-center">
            <BookOpen className="h-10 w-10 text-white/80" />
            <strong className="text-lg">O futuro se aprende.</strong>
            <span className="text-xs text-white/60">Sua próxima etapa começa aqui.</span>
          </div>
        </div>
      </div>
    </aside>
  </div>
);
