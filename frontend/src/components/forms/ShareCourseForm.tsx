import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, UserPlus, X, Search, Users } from 'lucide-react';
import {
  useShareCourse,
  useCourseShares,
  useSearchUsers,
  useUnshareCourse,
} from '../../hooks/useApi';
import { Avatar, Button, Card, Input } from '../ui';

interface ShareUser {
  id: string;
  login: string;
  name?: string;
  avatarUrl?: string;
}

export const ShareCourseForm = () => {
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const shareCourse = useShareCourse();
  const unshareCourse = useUnshareCourse();
  const { data: sharesData = [], isLoading: isLoadingShares } = useCourseShares(id || '');
  const { data: searchResults, isLoading: isSearching } = useSearchUsers(debouncedQuery);
  const [shares, setShares] = useState<
    Array<{
      userId: string;
      user: ShareUser;
      permission: 'VIEW' | 'EDIT';
    }>
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState<'VIEW' | 'EDIT'>('VIEW');
  const [error, setError] = useState('');
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setShares(
      sharesData.map((share) => ({
        userId: share.userId,
        user: share.user,
        permission: share.permission,
      }))
    );
  }, [sharesData]);

  // Debounce search
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleShare = async () => {
    if (!debouncedQuery.trim() || !id) return;

    const user = searchResults?.find(
      (u) => u.login === debouncedQuery.trim() || u.id === debouncedQuery.trim()
    );
    if (!user) {
      setError('Usuário não encontrado');
      return;
    }

    // Verifica se já está compartilhado
    if (shares.some((s) => s.userId === user.id)) {
      setError('Este usuário já tem acesso ao curso');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      await shareCourse.mutateAsync({ id, userId: user.id, permission: selectedPermission });
      setShares((prev) => [
        ...prev,
        {
          userId: user.id,
          user: {
            id: user.id,
            login: user.login,
            name: user.name,
            avatarUrl: user.avatarUrl,
          },
          permission: selectedPermission,
        },
      ]);
      setSearchQuery('');
    } catch (caught: unknown) {
      const failure = caught as { response?: { data?: { error?: string } } };
      setError(failure.response?.data?.error || 'Erro ao compartilhar');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnshare = async (userId: string) => {
    if (!id) return;
    try {
      await unshareCourse.mutateAsync({ id, userId });
      setShares((prev) => prev.filter((s) => s.userId !== userId));
    } catch (err) {
      console.error('Erro ao remover compartilhamento:', err);
    }
  };

  const handlePermissionChange = async (userId: string, permission: 'VIEW' | 'EDIT') => {
    if (!id) return;
    const previous = shares.find((share) => share.userId === userId)?.permission;
    setShares((prev) => prev.map((s) => (s.userId === userId ? { ...s, permission } : s)));
    try {
      await shareCourse.mutateAsync({ id, userId, permission });
    } catch (caught: unknown) {
      if (previous) {
        setShares((prev) =>
          prev.map((s) => (s.userId === userId ? { ...s, permission: previous } : s))
        );
      }
      const failure = caught as { response?: { data?: { error?: string } } };
      setError(failure.response?.data?.error ?? 'Erro ao atualizar permissão');
    }
  };

  return (
    <div className="space-y-5">
      <Card padding="none">
        <div className="border-b border-border px-5 py-4">
          <h2 className="text-lg font-bold text-text-primary">Adicionar usuário</h2>
          <p className="mt-0.5 text-xs text-text-muted">
            Busque pelo login exato e escolha a permissão de acesso.
          </p>
        </div>

        <div className="space-y-3 p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Input
                aria-label="Buscar usuário por login ou nome"
                placeholder="Buscar usuário por login ou nome..."
                value={searchQuery}
                onChange={handleSearch}
                leftIcon={<Search className="h-4 w-4" />}
                rightIcon={
                  isSearching ? (
                    <Loader2 className="h-4 w-4 animate-spin text-text-primary" />
                  ) : undefined
                }
                fullWidth
              />
            </div>

            <label className="sr-only" htmlFor="share-permission">
              Permissão
            </label>
            <select
              id="share-permission"
              value={selectedPermission}
              onChange={(e) => setSelectedPermission(e.target.value as 'VIEW' | 'EDIT')}
              className="h-11 rounded-md border border-border bg-bg-secondary px-3 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-border-focus sm:w-40"
            >
              <option value="VIEW">Visualizar</option>
              <option value="EDIT">Editar</option>
            </select>

            <Button
              onClick={handleShare}
              loading={isLoading}
              disabled={!debouncedQuery.trim() || isLoading}
              leftIcon={<UserPlus className="h-4 w-4" />}
              className="sm:flex-none"
            >
              Compartilhar
            </Button>
          </div>

          {error && (
            <p className="flex items-center gap-1.5 text-sm text-error-text" role="alert">
              <X className="h-4 w-4" />
              {error}
            </p>
          )}
        </div>
      </Card>

      <Card padding="none">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2 className="text-lg font-bold text-text-primary">Usuários com acesso</h2>
            <p className="mt-0.5 text-xs text-text-muted">
              {shares.length} {shares.length === 1 ? 'pessoa' : 'pessoas'} neste curso
            </p>
          </div>
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-bg-tertiary text-text-primary">
            <Users className="h-4 w-4" />
          </span>
        </div>

        {isLoadingShares ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : shares.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-bg-tertiary text-text-primary">
              <Users className="h-6 w-6" />
            </span>
            <h3 className="mt-4 font-semibold text-text-primary">Nenhum usuário compartilhado</h3>
            <p className="mt-1 text-sm text-text-muted">
              Adicione usuários acima para dar acesso ao curso.
            </p>
          </div>
        ) : (
          <ul>
            {shares.map((share) => (
              <li
                key={share.userId}
                className="flex flex-col gap-3 border-b border-border px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar
                    src={share.user.avatarUrl}
                    name={share.user.name || share.user.login}
                    size="md"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text-primary">
                      {share.user.name || share.user.login}
                    </p>
                    <p className="truncate text-xs text-text-muted">@{share.user.login}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <label className="sr-only" htmlFor={`permission-${share.userId}`}>
                    Permissão de {share.user.name || share.user.login}
                  </label>
                  <select
                    id={`permission-${share.userId}`}
                    value={share.permission}
                    onChange={(e) =>
                      handlePermissionChange(share.userId, e.target.value as 'VIEW' | 'EDIT')
                    }
                    className="h-9 rounded-md border border-border bg-bg-secondary px-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-border-focus"
                  >
                    <option value="VIEW">Visualizar</option>
                    <option value="EDIT">Editar</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleUnshare(share.userId)}
                    className="grid h-9 w-9 place-items-center rounded-md border border-border text-text-muted transition-colors hover:bg-error-light hover:text-error-text"
                    aria-label={`Remover acesso de ${share.user.name || share.user.login}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};
