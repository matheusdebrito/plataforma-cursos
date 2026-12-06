import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, Search, UserPlus, Users, X } from 'lucide-react';
import {
  useShareCourse,
  useCourseShares,
  useSearchUsers,
  useUnshareCourse,
} from '../../hooks/useApi';
import { Avatar, Button } from '../ui';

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
    Array<{ userId: string; user: ShareUser; permission: 'VIEW' | 'EDIT' }>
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

  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => setDebouncedQuery(searchQuery), 300);
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery]);

  const handleShare = async () => {
    if (!debouncedQuery.trim() || !id) return;

    const user = searchResults?.find(
      (item) => item.login === debouncedQuery.trim() || item.id === debouncedQuery.trim()
    );
    if (!user) {
      setError('Usuário não encontrado');
      return;
    }
    if (shares.some((item) => item.userId === user.id)) {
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
          user: { id: user.id, login: user.login, name: user.name, avatarUrl: user.avatarUrl },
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
      setShares((prev) => prev.filter((item) => item.userId !== userId));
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
    <div className="stack">
      <section className="card card-pad">
        <h3 style={{ marginBottom: 6 }}>Adicionar usuário</h3>
        <p className="small" style={{ marginBottom: 16 }}>
          Busque pelo login exato e escolha a permissão de acesso.
        </p>

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="searchbox flex-1">
            <Search className="icon" />
            <span className="sr-only">Buscar usuário</span>
            <input
              placeholder="Buscar usuário por login ou nome..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Buscar usuário por login ou nome"
            />
            {isSearching && <Loader2 className="h-4 w-4 animate-spin" />}
          </label>

          <select
            className="select"
            value={selectedPermission}
            onChange={(e) => setSelectedPermission(e.target.value as 'VIEW' | 'EDIT')}
            aria-label="Permissão"
          >
            <option value="VIEW">Visualizar</option>
            <option value="EDIT">Editar</option>
          </select>

          <Button
            onClick={handleShare}
            loading={isLoading}
            disabled={!debouncedQuery.trim() || isLoading}
            leftIcon={<UserPlus className="icon" />}
            className="sm:flex-none"
          >
            Compartilhar
          </Button>
        </div>

        {error && (
          <p className="field-error mt-3" role="alert">
            {error}
          </p>
        )}
      </section>

      <section>
        <div className="section-heading">
          <div>
            <h2>Usuários com acesso</h2>
            <p>
              {shares.length} {shares.length === 1 ? 'pessoa' : 'pessoas'} neste curso
            </p>
          </div>
        </div>

        {isLoadingShares ? (
          <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        ) : shares.length === 0 ? (
          <div className="card empty">
            <span className="stat-icon">
              <Users className="icon" />
            </span>
            <h3>Nenhum usuário compartilhado</h3>
            <p>Adicione usuários acima para dar acesso ao curso.</p>
          </div>
        ) : (
          <div className="card table-card">
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Usuário</th>
                    <th>Permissão</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {shares.map((share) => (
                    <tr key={share.userId}>
                      <td>
                        <div className="person">
                          <Avatar
                            src={share.user.avatarUrl}
                            name={share.user.name || share.user.login}
                            size="md"
                          />
                          <div>
                            <strong>{share.user.name || share.user.login}</strong>
                            <br />
                            <small>@{share.user.login}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <select
                          className="select"
                          style={{ width: 160, minWidth: 140 }}
                          value={share.permission}
                          onChange={(e) =>
                            handlePermissionChange(share.userId, e.target.value as 'VIEW' | 'EDIT')
                          }
                          aria-label={`Permissão de ${share.user.name || share.user.login}`}
                        >
                          <option value="VIEW">Visualizar</option>
                          <option value="EDIT">Editar</option>
                        </select>
                      </td>
                      <td>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            onClick={() => handleUnshare(share.userId)}
                            className="icon-button"
                            aria-label={`Remover acesso de ${share.user.name || share.user.login}`}
                          >
                            <X className="icon" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>{shares.length} usuário(s) com acesso</span>
              <small>Permissões validadas pelo servidor</small>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
