import { RegisterForm } from '../components/forms';
import { AuthLayout } from '../components/layout/AuthLayout';

export const RegisterPage = () => (
  <AuthLayout
    eyebrow="Comece sua jornada"
    title="Crie sua conta"
    subtitle="Preencha seus dados para começar a criar e compartilhar cursos."
    footer={
      <p className="text-xs text-text-muted">
        Ao criar a conta, você concorda com os termos de uso da plataforma.
      </p>
    }
  >
    <RegisterForm />
  </AuthLayout>
);
