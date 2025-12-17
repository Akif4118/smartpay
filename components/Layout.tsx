
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const BottomNav: React.FC = () => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-[420px] z-50">
      <div className="flex items-center justify-between rounded-full bg-surface-light/80 dark:bg-surface-dark/95 backdrop-blur-xl p-2.5 shadow-2xl border border-black/5 dark:border-white/10 ring-1 ring-black/5">
        <Link to="/home" className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${isActive('/home') ? 'bg-primary text-black shadow-glow' : 'text-gray-400 hover:text-primary'}`}>
          <span className="material-symbols-outlined filled">home</span>
        </Link>
        <Link to="/calendar" className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${isActive('/calendar') ? 'bg-primary text-black shadow-glow' : 'text-gray-400 hover:text-primary'}`}>
          <span className="material-symbols-outlined">calendar_month</span>
        </Link>
        <Link to="/add" className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-light dark:bg-[#2a3f24] text-primary border border-primary/20 hover:border-primary hover:bg-[#324a2b] -mt-6 shadow-lg transition-all active:scale-95">
          <span className="material-symbols-outlined text-[32px]">add</span>
        </Link>
        <Link to="/analysis" className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${isActive('/analysis') ? 'bg-primary text-black shadow-glow' : 'text-gray-400 hover:text-primary'}`}>
          <span className="material-symbols-outlined">pie_chart</span>
        </Link>
        <Link to="/settings" className={`flex h-12 w-12 items-center justify-center rounded-full transition-all ${isActive('/settings') ? 'bg-primary text-black shadow-glow' : 'text-gray-400 hover:text-primary'}`}>
          <span className="material-symbols-outlined">settings</span>
        </Link>
      </div>
    </nav>
  );
};

interface LayoutProps {
  children: React.ReactNode;
  showNav?: boolean;
}

const Layout: React.FC<LayoutProps> = ({ children, showNav = true }) => {
  return (
    <div className="min-h-screen max-w-md mx-auto relative bg-background-light dark:bg-background-dark overflow-x-hidden transition-colors duration-300">
      {children}
      {showNav && <BottomNav />}
    </div>
  );
};

export default Layout;
