import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input } from '../ui';


export const LoginForm = () => {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    login: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setError('');
    if (!formData.login.trim() || !formData.password) {
      setError('Informe seu login e senha.');
      return;
    }
    setIsLoading(true);

    try {
      await login({
        login: formData.login,
        password: formData.password,
      });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao fazer login. Verifique suas credenciais.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {error && (
        <div
          className="rounded-lg border border-error bg-error-light p-4 text-sm text-error"
          role="alert"
        >
          {error}
        </div>
      )}

      <Input
        label="Login"
        name="login"
        type="text"
        value={formData.login}
        onChange={handleChange}
        placeholder="Digite seu login"
        autoComplete="username"
        required
        error={error && !formData.login ? 'Login é obrigatório' : undefined}
        fullWidth
      />

      <div className="relative">
        <Input
          label="Senha"
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={formData.password}
          onChange={handleChange}
          placeholder="Digite sua senha"
          autoComplete="current-password"
          required
          error={error && !formData.password ? 'Senha é obrigatória' : undefined}
          fullWidth
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[38px] text-text-muted transition-colors hover:text-text-primary"
          aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>

      <Button type="submit" fullWidth size="lg" loading={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="h-5 w-5" />
            Entrando...
          </>
        ) : (
          'Entrar'
        )}
      </Button>

      <p className="text-center text-sm text-text-muted">
        Não tem conta?{' '}
        <Link to="/register" className="font-medium text-primary hover:underline">
          Cadastre-se
        </Link>
      </p>
    </form>
  );
};
