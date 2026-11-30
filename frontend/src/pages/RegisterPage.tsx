import { AuthLayout } from '../components/layout/AuthLayout';
import { RegisterForm } from '../components/forms';

export function RegisterPage() {
  return (
    <AuthLayout title="Crie sua conta" subtitle="Organize seus cursos em uma biblioteca pessoal.">
      <RegisterForm />
    </AuthLayout>
  );
}
