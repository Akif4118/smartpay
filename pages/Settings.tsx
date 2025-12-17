
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getTheme, setTheme, logoutUser, getUser, ThemeMode } from '../store';
import { User } from '../types';

const Settings: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [currentTheme, setCurrentTheme] = useState<ThemeMode>(getTheme());
  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  useEffect(() => {
    setUser(getUser());
  }, []);

  const handleLogout = () => {
    logoutUser();
    navigate('/login');
  };

  const handleThemeChange = (mode: ThemeMode) => {
    setTheme(mode);
    setCurrentTheme(mode);
    
    // Uygula
    const html = document.documentElement;
    if (mode === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      html.classList.toggle('dark', isDark);
    } else {
      html.classList.toggle('dark', mode === 'dark');
    }
    
    setIsThemeModalOpen(false);
  };

  const themeLabels: Record<ThemeMode, string> = {
    light: 'Aydınlık',
    dark: 'Karanlık',
    system: 'Sistem'
  };

  return (
    <Layout>
      <div className="page-transition px-6 pt-12 pb-32 min-h-screen text-gray-900 dark:text-white">
        <header className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Ayarlar</h1>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{user?.name || 'Kullanıcı'}</p>
          </div>
          <button 
            onClick={() => navigate('/profile')}
            className="w-12 h-12 rounded-full border-2 border-primary/20 shadow-sm flex items-center justify-center bg-gray-200 dark:bg-surface-dark text-gray-500 overflow-hidden active:scale-95 transition-transform"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <span className="material-symbols-outlined">person</span>
            )}
          </button>
        </header>

        <section className="mb-6">
          <h2 className="px-2 mb-3 text-xs font-black uppercase tracking-widest text-gray-400">Uygulama Kişiselleştirme</h2>
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/manage-categories')}
              className="w-full flex items-center justify-between p-4 bg-white dark:bg-surface-dark rounded-2xl shadow-soft border border-black/5 dark:border-white/5 hover:border-primary/20 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-primary/10 text-primary">
                  <span className="material-symbols-outlined">category</span>
                </div>
                <div className="text-left">
                  <span className="font-bold block">Kategorileri Yönet</span>
                  <span className="text-xs text-gray-400 font-medium">Özel kategoriler ekle veya düzenle</span>
                </div>
              </div>
              <span className="material-symbols-outlined text-gray-300">chevron_right</span>
            </button>

            <button 
              onClick={() => setIsThemeModalOpen(true)}
              className="w-full flex items-center justify-between p-4 bg-white dark:bg-surface-dark rounded-2xl shadow-soft border border-black/5 dark:border-white/5 hover:border-primary/20 transition-all"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#FFF3E0] dark:bg-orange-500/20 text-orange-600 dark:text-orange-400">
                  <span className="material-symbols-outlined">palette</span>
                </div>
                <div className="text-left">
                  <span className="font-bold block">Görünüm</span>
                  <span className="text-xs text-gray-400 font-medium">Uygulama temasını değiştir</span>
                </div>
              </div>
              <div className="flex items-center gap-1 text-primary">
                <span className="text-xs font-bold uppercase tracking-wider">{themeLabels[currentTheme]}</span>
                <span className="material-symbols-outlined text-gray-300">chevron_right</span>
              </div>
            </button>
          </div>
        </section>

        <section className="mb-6">
          <h2 className="px-2 mb-3 text-xs font-black uppercase tracking-widest text-gray-400">Hesap Ayarları</h2>
          <div className="space-y-3">
            {[
              { label: 'Profilimi Düzenle', icon: 'edit', path: '/profile', color: '#E8F5E9', darkColor: 'bg-green-500/20', textColor: 'text-green-600' },
              { label: 'Şifreyi Değiştir', icon: 'lock', path: '/change-password', color: '#E3F2FD', darkColor: 'bg-blue-500/20', textColor: 'text-blue-600' }
            ].map(item => (
              <button 
                key={item.label}
                onClick={() => navigate(item.path)}
                className="w-full flex items-center justify-between p-4 bg-white dark:bg-surface-dark rounded-2xl shadow-soft border border-black/5 dark:border-white/5 hover:border-primary/20 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center dark:${item.darkColor} ${item.textColor}`} style={{ backgroundColor: item.color }}>
                    <span className="material-symbols-outlined">{item.icon}</span>
                  </div>
                  <span className="font-bold">{item.label}</span>
                </div>
                <span className="material-symbols-outlined text-gray-300">chevron_right</span>
              </button>
            ))}
          </div>
        </section>

        <div className="mt-12 px-2">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 p-5 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 font-black uppercase tracking-widest rounded-2xl shadow-sm hover:bg-red-100 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined">logout</span>
            Çıkış Yap
          </button>
          <p className="mt-4 text-center text-xs text-gray-400 font-bold uppercase tracking-widest">Versiyon 1.0.2 • SmartPay</p>
        </div>

        {/* Tema Seçim Modalı */}
        {isThemeModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-white dark:bg-surface-dark rounded-t-[2.5rem] p-8 shadow-2xl animate-slide-up border-t border-black/5 dark:border-white/10">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black">Görünüm Seç</h3>
                <button 
                  onClick={() => setIsThemeModalOpen(false)} 
                  className="w-10 h-10 flex items-center justify-center bg-gray-100 dark:bg-white/5 rounded-full text-gray-400"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {(['light', 'dark', 'system'] as ThemeMode[]).map(mode => (
                  <button
                    key={mode}
                    onClick={() => handleThemeChange(mode)}
                    className={`flex items-center justify-between p-5 rounded-3xl border-2 transition-all ${
                      currentTheme === mode 
                        ? 'border-primary bg-primary/5' 
                        : 'border-black/5 dark:border-white/5 bg-gray-50 dark:bg-black/20'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        currentTheme === mode ? 'bg-primary text-black' : 'bg-white dark:bg-surface-dark text-gray-400 shadow-sm'
                      }`}>
                        <span className="material-symbols-outlined">
                          {mode === 'light' ? 'light_mode' : mode === 'dark' ? 'dark_mode' : 'settings_brightness'}
                        </span>
                      </div>
                      <span className={`font-black uppercase tracking-widest ${currentTheme === mode ? 'text-primary' : 'text-gray-500'}`}>
                        {themeLabels[mode]}
                      </span>
                    </div>
                    {currentTheme === mode && (
                      <span className="material-symbols-outlined text-primary">check_circle</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Settings;
