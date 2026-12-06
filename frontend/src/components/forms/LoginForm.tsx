import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input } from '../ui';

export const LoginForm = () => {
  const { login, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    remember: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await login({
        login: formData.login,
        password: formData.password,
      });
    } catch (err: unknown) {
      const failure = err as { response?: { data?: { error?: string } } };
      setError(failure.response?.data?.error || 'Erro ao fazer login. Verifique suas credenciais.');
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error && (
        <p className="field-error mb-4" role="alert">
          {error}
        </p>
      )}

      <Input
        label="Login ou E-mail"
        name="login"
        type="text"
        value={formData.login}
        onChange={handleChange}
        placeholder="Digite seu login"
        autoComplete="username"
        required
        error={error && !formData.login ? 'Login é obrigatório' : undefined}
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
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-2 top-[30px] text-text-muted transition-colors hover:text-text-primary"
          aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <div className="auth-row">
        <label className="check">
          <input
            type="checkbox"
            name="remember"
            checked={formData.remember}
            onChange={handleChange}
          />
          Lembrar de mim
        </label>
      </div>

      <Button
        type="submit"
        fullWidth
        loading={isLoading}
        rightIcon={<ArrowRight className="h-4 w-4" />}
      >
        Entrar
      </Button>

      <p className="auth-footer">
        Ainda não tem conta?{' '}
        <Link to="/register" className="text-link">
          Criar conta
        </Link>
      </p>
    </form>
  );
};
