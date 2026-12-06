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
  <Card padding="none">
    <CardContent className="empty">
      <span className="stat-icon">
        <Lock className="icon" />
      </span>
      <h2>{title}</h2>
      <p>{message}</p>
      <Link to={backTo}>
        <Button variant="secondary">{backLabel}</Button>
      </Link>
    </CardContent>
  </Card>
);
