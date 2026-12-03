import React from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // Show sidebar for dashboard or management pages
  const isDashboardView =
    isAuthenticated &&
    (location.pathname.startsWith('/admin') ||
      location.pathname.startsWith('/organiser') ||
      location.pathname.startsWith('/participant') ||
      location.pathname.startsWith('/reports') ||
      location.pathname.startsWith('/profile') ||
      location.pathname.startsWith('/notifications') ||
      location.pathname === '/events/create');

  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col font-sans text-[#1D1D1F]">
      <Navbar />

      <div className="flex-1 flex">
        {isDashboardView && <Sidebar />}

        <main className={`flex-1 ${isDashboardView ? 'p-6 lg:p-8 max-w-7xl' : ''} overflow-x-hidden`}>
          {children}
        </main>
      </div>

      {!isDashboardView && (
        <footer className="bg-white/80 backdrop-blur-md border-t border-black/5 py-8 px-4 text-center text-sm text-[#6E6E73]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <span className="font-semibold text-[#1D1D1F]">VerveHub</span>
              <span className="text-[#86868B]">•</span>
              <span>Wipro COE .NET Capstone Project</span>
            </div>
            <p className="text-xs text-[#86868B]">
              Built with Clean Architecture (.NET 10 Web API, EF Core, SQL Server) &amp; React TypeScript
            </p>
          </div>
        </footer>
      )}
    </div>
  );
};
