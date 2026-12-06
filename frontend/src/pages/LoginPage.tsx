import { LoginForm } from '../components/forms';
import { AuthLayout } from '../components/layout/AuthLayout';

export const LoginPage = () => (
  <AuthLayout
    eyebrow="Bem-vindo de volta"
    title="Entre na sua conta"
    subtitle="Acesse seus cursos e continue aprendendo de onde parou."
  >
    <LoginForm />
  </AuthLayout>
);
