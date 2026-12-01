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
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex">
        {isDashboardView && <Sidebar />}

        <main className={`flex-1 ${isDashboardView ? 'p-6 lg:p-8 max-w-7xl' : ''} overflow-x-hidden`}>
          {children}
        </main>
      </div>

      {!isDashboardView && (
        <footer className="bg-white border-t border-slate-200 py-8 px-4 text-center text-sm text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-slate-900">XYZ Events Pvt. Ltd.</span>
              <span className="text-slate-400">|</span>
              <span>Wipro COE .NET Capstone Project</span>
            </div>
            <p className="text-xs text-slate-400">
              Built with Clean Architecture (.NET 8 Web API, EF Core, SQL Server) &amp; React TypeScript
            </p>
          </div>
        </footer>
      )}
    </div>
  );
};
