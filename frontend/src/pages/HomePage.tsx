import { useAuth } from '../hooks/useAuth';
import { PageSpinner } from '../components/ui';
import { Layout } from '../components/layout/Layout';
import { LandingPage } from './LandingPage';
import { DashboardPage } from './DashboardPage';

export const HomePage = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <PageSpinner message="Carregando..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  return (
    <Layout>
      <DashboardPage />
    </Layout>
  );
};
