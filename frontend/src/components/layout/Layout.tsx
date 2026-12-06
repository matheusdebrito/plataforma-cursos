import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';

export const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-bg-primary">
      <a href="#main-content" className="skip-link">
        Ir para o conteúdo
      </a>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-[var(--sidebar-width)]">
        <Header onOpenSidebar={() => setSidebarOpen(true)} sidebarOpen={sidebarOpen} />

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1450px] flex-1 px-4 pb-10 pt-6 sm:px-6 lg:px-8"
        >
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
};
