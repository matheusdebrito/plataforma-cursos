import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button, Input } from '../ui';
import { clsx } from 'clsx';

export const RegisterForm = () => {
  const { register, isLoading } = useAuth();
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
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    const error = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));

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

    const newErrors: Record<string, string> = {};
    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key as keyof typeof formData]);
      if (error) newErrors[key] = error;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      await register({
        name: formData.name,
        login: formData.login,
        password: formData.password,
      });
    } catch (err: unknown) {
      const failure = err as {
        response?: {
          data?: { details?: Array<{ field: string; message: string }>; error?: string };
        };
      };
      if (failure.response?.data?.details) {
        const fieldErrors: Record<string, string> = {};
        failure.response.data.details.forEach((detail) => {
          fieldErrors[detail.field] = detail.message;
        });
        setErrors(fieldErrors);
      } else {
        setErrors({ form: failure.response?.data?.error || 'Erro ao criar conta' });
      }
    }
  };

  const strengthColor = () => {
    if (passwordStrength < 25) return 'bg-error';
    if (passwordStrength < 75) return 'bg-warning';
    return 'bg-success';
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {errors.form && (
        <p className="field-error mb-4" role="alert">
          {errors.form}
        </p>
      )}

      <Input
        label="Nome completo"
        name="name"
        type="text"
        value={formData.name}
        onChange={handleChange}
        placeholder="Seu nome"
        autoComplete="name"
        error={errors.name}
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

      {formData.password && (
        <div className="mb-4">
          <div className="progress">
            <span className={clsx(strengthColor())} style={{ width: `${passwordStrength}%` }} />
          </div>
          <p className="small mt-1">Força da senha: {Math.round(passwordStrength)}%</p>
        </div>
      )}

      <div className="relative">
        <Input
          label="Confirmar senha"
          name="confirmPassword"
          type={showConfirmPassword ? 'text' : 'password'}
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Digite a senha novamente"
          autoComplete="new-password"
          error={errors.confirmPassword}
        />
        <button
          type="button"
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          className="absolute right-2 top-[30px] text-text-muted transition-colors hover:text-text-primary"
          aria-label={showConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}
        >
          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <Button
        type="submit"
        fullWidth
        loading={isLoading}
        rightIcon={<ArrowRight className="h-4 w-4" />}
      >
        Criar conta
      </Button>

      <p className="auth-footer">
        Já tem conta?{' '}
        <Link to="/login" className="text-link">
          Entrar
        </Link>
      </p>
    </form>
  );
};
