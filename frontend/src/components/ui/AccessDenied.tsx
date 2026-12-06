import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Button } from './Button';
import { Card, CardContent } from './Card';

interface AccessDeniedProps {
  title?: string;
  message?: string;
  backTo?: string;
  backLabel?: string;
}

export const AccessDenied = ({
  title = 'Acesso restrito',
  message = 'Você não tem permissão para acessar esta área. Peça ao criador do curso para liberar o acesso de edição.',
  backTo = '/',
  backLabel = 'Voltar à visão geral',
}: AccessDeniedProps) => (
  <Card>
    <CardContent className="py-14 text-center">
      <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-bg-tertiary text-text-primary">
        <Lock className="h-6 w-6" />
      </span>
      <h2 className="mt-4 text-lg font-bold text-text-primary">{title}</h2>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-text-muted">{message}</p>
      <Link to={backTo} className="mt-5 inline-block">
        <Button variant="secondary">{backLabel}</Button>
      </Link>
    </CardContent>
  </Card>
);
