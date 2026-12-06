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
            <p>Aprendizado contínuo, no seu ritmo. Crie, organize e compartilhe cursos.</p>
          </div>
          <div className="footer-links">
            <Link to="/">Início</Link>
            <Link to="/cursos">Cursos</Link>
            <Link to="/ajuda">Ajuda</Link>
            <Link to="/login">Área do aluno</Link>
          </div>
        </div>
        <div className="copyright">
          © {currentYear} Plataforma de Cursos. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};
