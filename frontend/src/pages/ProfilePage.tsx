import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { authService } from '../services/auth';
import { Avatar, Button, Input } from '../components/ui';

export const ProfilePage = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [profile, setProfile] = useState({
    name: user?.name ?? '',
    avatarUrl: user?.avatarUrl ?? '',
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const handleSaveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileError('');

    if (!profile.name.trim()) {
      setProfileError('Nome é obrigatório');
      return;
    }

    setIsSavingProfile(true);
    try {
      await updateProfile({
        name: profile.name.trim(),
        avatarUrl: profile.avatarUrl.trim() || undefined,
      });
      addToast({ type: 'success', title: 'Perfil atualizado' });
    } catch (err: unknown) {
      const failure = err as { response?: { data?: { error?: string } } };
      setProfileError(failure.response?.data?.error || 'Não foi possível salvar o perfil');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPasswordError('');

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('A nova senha e a confirmação não coincidem');
      return;
    }
    if (passwords.newPassword.length < 8) {
      setPasswordError('A nova senha deve ter no mínimo 8 caracteres');
      return;
    }

    setIsSavingPassword(true);
    try {
      await authService.changePassword(passwords);
      addToast({
        type: 'success',
        title: 'Senha alterada',
        message: 'Faça login novamente com a nova senha.',
      });
      await logout();
      navigate('/login', { replace: true });
    } catch (err: unknown) {
      const failure = err as { response?: { data?: { error?: string } } };
      setPasswordError(failure.response?.data?.error || 'Não foi possível alterar a senha');
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div>
      <div className="app-head">
        <div>
          <h1>Meu perfil</h1>
          <p>Gerencie seus dados e o acesso à sua conta.</p>
        </div>
      </div>

      <div className="editor-layout">
        <section className="card card-pad">
          <div className="person" style={{ marginBottom: 23 }}>
            <Avatar src={user?.avatarUrl} name={user?.name || user?.login} size="xl" />
            <div>
              <h3>{user?.name || user?.login}</h3>
              <small>{user?.login}</small>
            </div>
          </div>

          <h3 style={{ marginBottom: 16 }}>Informações pessoais</h3>
          <form onSubmit={handleSaveProfile} noValidate>
            {profileError && (
              <p className="field-error mb-4" role="alert">
                {profileError}
              </p>
            )}

            <Input
              label="Nome completo"
              value={profile.name}
              onChange={(e) => setProfile((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Seu nome"
              maxLength={150}
            />

            <Input label="Login (não editável)" value={user?.login ?? ''} disabled readOnly />

            <Input
              label="URL do avatar"
              value={profile.avatarUrl}
              onChange={(e) => setProfile((prev) => ({ ...prev, avatarUrl: e.target.value }))}
              placeholder="https://exemplo.com/avatar.png"
              helperText="Opcional. Use uma URL pública de imagem."
            />

            <Button type="submit" loading={isSavingProfile}>
              Salvar alterações
            </Button>
          </form>
        </section>

        <div className="stack">
          <section className="card card-pad">
            <div className="spread" style={{ marginBottom: 14 }}>
              <h3>Segurança</h3>
              <span className="stat-icon">
                <ShieldCheck className="icon" />
              </span>
            </div>
            <p className="small" style={{ marginBottom: 16 }}>
              Altere sua senha. Ao salvar, todas as sessões serão encerradas.
            </p>

            <form onSubmit={handleChangePassword} noValidate>
              {passwordError && (
                <p className="field-error mb-4" role="alert">
                  {passwordError}
                </p>
              )}

              <Input
                label="Senha atual"
                type="password"
                autoComplete="current-password"
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
              />

              <Input
                label="Nova senha"
                type="password"
                autoComplete="new-password"
                value={passwords.newPassword}
                onChange={(e) => setPasswords((prev) => ({ ...prev, newPassword: e.target.value }))}
              />

              <Input
                label="Confirmar nova senha"
                type="password"
                autoComplete="new-password"
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
              />

              <Button type="submit" loading={isSavingPassword}>
                Alterar senha
              </Button>
            </form>
          </section>

          <section className="card card-pad">
            <h3 style={{ marginBottom: 12 }}>Sessão</h3>
            <p className="small" style={{ marginBottom: 16 }}>
              Encerre a sessão neste dispositivo.
            </p>
            <Button
              variant="secondary"
              fullWidth
              leftIcon={<LogOut className="icon" />}
              onClick={async () => {
                await logout();
                navigate('/login', { replace: true });
              }}
            >
              Sair da conta
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
};
