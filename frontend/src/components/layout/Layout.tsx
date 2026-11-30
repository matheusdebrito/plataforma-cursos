import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';

export const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-bg-primary">
      <Header />

      <div className="flex flex-1">
        {/* Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        {/* Main Content */}
        <main className="min-w-0 flex-1 lg:ml-0">
          <div className="min-h-[calc(100vh-4rem)] lg:ml-64">
            <Outlet />
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
