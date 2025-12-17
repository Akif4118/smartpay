
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUser } from '../store';

const Splash: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Eğer kullanıcı zaten giriş yapmışsa doğrudan ana sayfaya git
    const user = getUser();
    if (user) {
      navigate('/home');
    }
  }, [navigate]);

  return (
    <div className="page-transition relative flex h-screen w-full flex-col justify-between bg-brand-blue overflow-hidden text-white">
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute -top-[20%] -right-[20%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[10%] -left-[10%] w-[400px] h-[400px] bg-primary/10 rounded-full blur-[80px]"></div>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center w-full px-6 z-10">
        <div className="relative group mb-10">
          <div className="absolute -inset-4 bg-primary/20 rounded-full blur-xl group-hover:bg-primary/30 transition-all duration-500"></div>
          <div className="relative flex items-center justify-center w-32 h-32 bg-white/10 backdrop-blur-md border border-white/10 rounded-3xl shadow-2xl">
            <span className="material-symbols-outlined text-primary text-[64px]">account_balance_wallet</span>
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-4 max-w-xs mx-auto text-center">
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
            Cebindeki sızıntıları durdurmaya hazır mısın?
          </h1>
          <p className="text-white/70 text-sm font-medium leading-relaxed">
            Aboneliklerini yönet, gereksiz harcamaları bul ve tasarruf etmeye hemen başla.
          </p>
        </div>
      </div>

      <div className="w-full px-6 pb-12 pt-6 z-10">
        <button 
          onClick={() => navigate('/login')}
          className="flex w-full items-center justify-center h-14 bg-primary hover:bg-primary/90 text-background-dark text-lg font-bold rounded-xl transition-transform active:scale-95 shadow-glow"
        >
          Devam Et
          <span className="material-symbols-outlined ml-2">arrow_forward</span>
        </button>
      </div>
    </div>
  );
};

export default Splash;
