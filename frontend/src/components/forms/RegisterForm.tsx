import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input } from '../ui';
import { clsx } from 'clsx';

export const RegisterForm = () => {
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    login: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [passwordStrength, setPasswordStrength] = useState(0);

  const validateField = (name: string, value: string) => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Nome é obrigatório';
        if (value.length > 150) return 'Nome deve ter no máximo 150 caracteres';
        return '';
      case 'login':
        if (!value.trim()) return 'Login é obrigatório';
        if (value.length < 3) return 'Login deve ter no mínimo 3 caracteres';
        if (value.length > 100) return 'Login deve ter no máximo 100 caracteres';
        if (!/^[a-zA-Z0-9_.-]+$/.test(value)) {
          return 'Login pode conter apenas letras, números, ponto, underscore e hífen';
        }
        return '';
      case 'password':
        if (!value) return 'Senha é obrigatória';
        if (value.length < 8) return 'Mínimo 8 caracteres';
        if (!/[A-Z]/.test(value)) return 'Pelo menos uma maiúscula';
        if (!/[a-z]/.test(value)) return 'Pelo menos uma minúscula';
        if (!/[0-9]/.test(value)) return 'Pelo menos um número';
        if (!/[!@#$%^&*]/.test(value)) return 'Pelo menos um símbolo (!@#$%^&*)';
        return '';
      case 'confirmPassword':
        if (!value) return 'Confirme sua senha';
        if (value !== formData.password) return 'As senhas não coincidem';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Validação em tempo real
    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));

    // Calcula força da senha
    if (name === 'password') {
      let strength = 0;
      if (value.length >= 8) strength += 25;
      if (/[A-Z]/.test(value)) strength += 25;
      if (/[a-z]/.test(value)) strength += 25;
      if (/[0-9]/.test(value)) strength += 12.5;
      if (/[!@#$%^&*]/.test(value)) strength += 12.5;
      setPasswordStrength(strength);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    // Valida todos os campos
    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key as keyof typeof formData]);
      if (error) newErrors[key] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      await register({
        name: formData.name,
        login: formData.login,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
    } catch (err: any) {
      if (err.response?.data?.details) {
        const fieldErrors: Record<string, string> = {};
        err.response.data.details.forEach((detail: any) => {
          fieldErrors[detail.field.replace(/^body\./, '')] = detail.message;
        });
        setErrors(fieldErrors);
      } else {
        setErrors({ form: err.response?.data?.error || 'Erro ao criar conta' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getStrengthColor = () => {
    if (passwordStrength < 25) return 'bg-error';
    if (passwordStrength < 50) return 'bg-warning';
    if (passwordStrength < 75) return 'bg-yellow-500';
    return 'bg-success';
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {errors.form && (
        <div
          className="rounded-lg border border-error bg-error-light p-4 text-sm text-error"
          role="alert"
        >
          {errors.form}
        </div>
      )}

      <Input
        label="Nome Completo"
        name="name"
        type="text"
        value={formData.name}
        onChange={handleChange}
        placeholder="Seu nome completo"
        autoComplete="name"
        error={errors.name}
        fullWidth
      />

      <Input
        label="Login"
        name="login"
        type="text"
        value={formData.login}
        onChange={handleChange}
        placeholder="Escolha um login único"
        autoComplete="username"
        error={errors.login}
        helperText="Apenas letras, números, ponto, underscore e hífen"
        fullWidth
      />

      <div className="relative">
        <Input
          label="Senha"
          name="password"
          type={showPassword ? 'text' : 'password'}
          value={formData.password}
          onChange={handleChange}
          placeholder="Crie uma senha forte"
          autoComplete="new-password"
          error={errors.password}
          helperText="Mínimo 8 caracteres, maiúscula, minúscula, número e símbolo"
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

      {/* Password Strength Meter */}
      {formData.password && (
        <div className="space-y-1">
          <div className="h-2 overflow-hidden rounded-full bg-bg-tertiary">
            <div
              className={clsx(
                'h-full rounded-full transition-all duration-300',
                getStrengthColor()
              )}
              style={{ width: `${passwordStrength}%` }}
            />
          </div>
          <p className="text-xs text-text-muted">Força da senha: {Math.round(passwordStrength)}%</p>
        </div>
      )}

      <div className="relative">
        <Input
          label="Confirmar Senha"
          name="confirmPassword"
          type={showConfirmPassword ? 'text' : 'password'}
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirme sua senha"
          autoComplete="new-password"
          error={errors.confirmPassword}
          fullWidth
        />
        <button
          type="button"
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          className="absolute right-3 top-[38px] text-text-muted transition-colors hover:text-text-primary"
          aria-label={showConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>

      {errors.confirmPassword && (
        <div className="flex items-center gap-2 text-sm text-error">
          <svg className="h-4 w-4 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 11-2 0 1 1 0 012 0z"
              clipRule="evenodd"
            />
          </svg>
          {errors.confirmPassword}
        </div>
      )}

      <Button type="submit" fullWidth size="lg" loading={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="h-5 w-5" />
            Criando conta...
          </>
        ) : (
          'Criar conta'
        )}
      </Button>

      <p className="text-center text-sm text-text-muted">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-primary hover:underline">
          Faça login
        </Link>
      </p>
    </form>
  );
};
