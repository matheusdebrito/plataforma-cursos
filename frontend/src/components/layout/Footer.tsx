import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <Logo />
            <p>Crie, organize e compartilhe cursos em vídeo com acompanhamento de progresso.</p>
          </div>
          <div className="footer-links">
            <Link to="/">Visão geral</Link>
            <Link to="/courses/new">Novo curso</Link>
          </div>
        </div>
        <div className="copyright">
          © {currentYear} Plataforma de Cursos. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};
