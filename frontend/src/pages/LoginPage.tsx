import { AuthLayout } from '../components/layout/AuthLayout';
import { LoginForm } from '../components/forms';

export function LoginPage() {
  return (
    <AuthLayout title="Bem-vindo de volta" subtitle="Entre para continuar seus estudos.">
      <LoginForm />
    </AuthLayout>
  );
}
