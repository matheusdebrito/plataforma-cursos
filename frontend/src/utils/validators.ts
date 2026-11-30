// Validadores

export const validateEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validateLogin = (login: string): { valid: boolean; message?: string } => {
  if (!login) return { valid: false, message: 'Login é obrigatório' };
  if (login.length < 3) return { valid: false, message: 'Login deve ter no mínimo 3 caracteres' };
  if (login.length > 100)
    return { valid: false, message: 'Login deve ter no máximo 100 caracteres' };
  if (!/^[a-zA-Z0-9_.-]+$/.test(login)) {
    return {
      valid: false,
      message: 'Login pode conter apenas letras, números, ponto, underscore e hífen',
    };
  }
  return { valid: true };
};

export const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (!password) return { valid: false, message: 'Senha é obrigatória' };
  if (password.length < 8) return { valid: false, message: 'Mínimo 8 caracteres' };
  if (!/[A-Z]/.test(password)) return { valid: false, message: 'Pelo menos uma maiúscula' };
  if (!/[a-z]/.test(password)) return { valid: false, message: 'Pelo menos uma minúscula' };
  if (!/[0-9]/.test(password)) return { valid: false, message: 'Pelo menos um número' };
  if (!/[!@#$%^&*]/.test(password))
    return { valid: false, message: 'Pelo menos um símbolo (!@#$%^&*)' };
  return { valid: true };
};

export const validateRequired = (
  value: any,
  fieldName: string
): { valid: boolean; message?: string } => {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return { valid: false, message: `${fieldName} é obrigatório` };
  }
  return { valid: true };
};

export const validateFileSize = (
  file: File,
  maxSizeMB: number
): { valid: boolean; message?: string } => {
  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    return { valid: false, message: `Arquivo deve ter no máximo ${maxSizeMB}MB` };
  }
  return { valid: true };
};

export const validateFileType = (
  file: File,
  allowedTypes: string[]
): { valid: boolean; message?: string } => {
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      message: `Tipo de arquivo não permitido. Permitidos: ${allowedTypes.join(', ')}`,
    };
  }
  return { valid: true };
};

export const validateURL = (url: string): { valid: boolean; message?: string } => {
  try {
    new URL(url);
    return { valid: true };
  } catch {
    return { valid: false, message: 'URL inválida' };
  }
};
