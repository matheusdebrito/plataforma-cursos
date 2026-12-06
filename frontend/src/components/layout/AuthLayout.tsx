import type { ReactNode } from 'react';
import { Award, BookOpen, Clock } from 'lucide-react';
import { Logo } from './Logo';

interface AuthLayoutProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}

const features = [
  { icon: BookOpen, label: 'Conteúdo organizado e acessível' },
  { icon: Clock, label: 'Aprenda no seu próprio ritmo' },
  { icon: Award, label: 'Acompanhe suas conquistas' },
];

export const AuthLayout = ({ eyebrow, title, subtitle, children }: AuthLayoutProps) => (
  <main className="auth" id="main-content">
    <a href="#auth-form-content" className="skip">
      Ir para o conteúdo
    </a>

    <section className="auth-left">
      <Logo />

      <div className="auth-form" id="auth-form-content">
        <span className="eyebrow">{eyebrow}</span>
        <h1 style={{ marginTop: 10 }}>{title}</h1>
        <p>{subtitle}</p>
        {children}
      </div>
    </section>

    <aside className="auth-art" aria-hidden="true">
      <div className="auth-art-inner">
        <span className="pill" style={{ background: '#ffffff19', color: '#d8d8d8' }}>
          APRENDIZADO SEM LIMITES
        </span>
        <h2>Conhecimento que abre novos caminhos.</h2>
        <p>Uma plataforma pensada para transformar seu tempo de estudo em evolução real.</p>

        {features.map(({ icon: Icon, label }) => (
          <div className="auth-feature" key={label}>
            <span className="stat-icon" style={{ background: '#ffffff16', color: '#d5d5d5' }}>
              <Icon className="icon" />
            </span>
            {label}
          </div>
        ))}

        <div className="mock-screen">
          <BookOpen className="icon" />
          <strong>O futuro se aprende.</strong>
          <small style={{ color: '#d8d8d8' }}>Sua próxima etapa começa aqui.</small>
        </div>
      </div>
    </aside>
  </main>
);
