import { RegisterForm } from '../components/forms';
import { AuthLayout } from '../components/layout/AuthLayout';

export const RegisterPage = () => (
  <AuthLayout
    eyebrow="Comece sua jornada"
    title="Crie sua conta"
    subtitle="Preencha seus dados para começar a criar e compartilhar cursos."
  >
    <RegisterForm />
  </AuthLayout>
);
