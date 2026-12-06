import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { PublicLayout } from '../components/layout/PublicLayout';

const faqs = [
  {
    question: 'Como acesso meus cursos?',
    answer:
      'Entre na sua conta e abra a seção "Meus cursos". Lá estão os cursos que você criou e os que foram compartilhados com você.',
  },
  {
    question: 'Como acompanho meu progresso?',
    answer:
      'Na página da aula, o player salva sua posição automaticamente. Ao concluir uma aula, marque-a como concluída para atualizar o progresso do curso.',
  },
  {
    question: 'Como compartilho um curso?',
    answer:
      'Na página do curso, use "Compartilhar" para buscar um usuário pelo login e definir a permissão de visualização ou edição.',
  },
  {
    question: 'Como envio os vídeos das aulas?',
    answer:
      'Abra "Gerenciar aulas" no curso, clique em "Nova aula" e selecione o vídeo (MP4, WebM ou MOV). Não há limite de tamanho configurado.',
  },
  {
    question: 'Como altero minha senha?',
    answer:
      'Acesse "Meu perfil" e use a seção "Segurança". Após a troca, todas as sessões são encerradas e você deve entrar novamente.',
  },
  {
    question: 'Esqueci minha senha. O que faço?',
    answer:
      'A recuperação por e-mail ainda não está disponível. Se você não consegue entrar, solicite ao responsável pela plataforma a redefinição do acesso.',
  },
];

export const HelpPage = () => (
  <PublicLayout active="ajuda">
    <div className="wrap">
      <div className="page-head">
        <div className="breadcrumbs">
          <Link to="/">Início</Link>
          <ChevronRight className="icon" />
          <span>Ajuda</span>
        </div>
        <h1>Central de ajuda</h1>
        <p>Encontre respostas para as dúvidas mais comuns.</p>
      </div>

      <div className="stack" style={{ maxWidth: 780, marginBottom: 48 }}>
        {faqs.map((faq) => (
          <details className="module" key={faq.question}>
            <summary>
              {faq.question}
              <ChevronRight className="icon" />
            </summary>
            <div className="card-pad">
              <p>{faq.answer}</p>
            </div>
          </details>
        ))}

        <div className="card card-pad">
          <h3>Precisa de mais ajuda?</h3>
          <p style={{ margin: '9px 0 15px' }}>
            Entre na sua conta para acessar seus cursos ou fale com o responsável pela plataforma.
          </p>
          <Link to="/login" className="btn secondary">
            Acessar minha conta
          </Link>
        </div>
      </div>
    </div>
  </PublicLayout>
);
