
import React, { useEffect } from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Splash from './pages/Splash';
import Dashboard from './pages/Dashboard';
import Analysis from './pages/Analysis';
import Calendar from './pages/Calendar';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import AddSubscription from './pages/AddSubscription';
import EditSubscription from './pages/EditSubscription';
import ManageCategories from './pages/ManageCategories';
import Profile from './pages/Profile';
import ChangePassword from './pages/ChangePassword';
import { getTheme } from './store';

const App: React.FC = () => {
  useEffect(() => {
    const applyTheme = () => {
      const theme = getTheme();
      const html = document.documentElement;
      
      if (theme === 'system') {
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        html.classList.toggle('dark', isDark);
      } else {
        html.classList.toggle('dark', theme === 'dark');
      }
    };

    applyTheme();
    
    // Sistem tema değişimlerini dinle
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = () => {
      if (getTheme() === 'system') applyTheme();
    };
    
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Splash />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/home" element={<Dashboard />} />
        <Route path="/analysis" element={<Analysis />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/add" element={<AddSubscription />} />
        <Route path="/edit/:id" element={<EditSubscription />} />
        <Route path="/manage-categories" element={<ManageCategories />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </Router>
  );
};

export default App;
