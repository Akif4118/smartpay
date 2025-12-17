
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { saveUser } from '../store';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Giriş yapıldığında mock bir kullanıcı ismi kaydedelim (veya e-postanın başını kullanalım)
    const nameFromEmail = email.split('@')[0];
    const capitalizedName = nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);
    
    saveUser({
      name: capitalizedName || 'Kullanıcı',
      email: email,
      avatar: `https://picsum.photos/seed/${capitalizedName}/200`
    });
    
    navigate('/home');
  };

  return (
    <div className="page-transition relative flex min-h-screen w-full flex-col overflow-hidden max-w-md mx-auto bg-background-dark text-white p-6 justify-center">
      <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
      
      <div className="mb-12 text-center z-10">
        <h1 className="text-[32px] font-extrabold leading-tight tracking-tight mb-2">Tekrar Hoşgeldiniz</h1>
        <p className="text-gray-400 text-base font-medium">Hesabınıza giriş yaparak finansal özgürlüğünüze adım atın.</p>
      </div>

      <form className="flex flex-col gap-6 z-10" onSubmit={handleLogin}>
        <div className="space-y-2">
          <label className="text-base font-bold ml-1 text-gray-300">E-posta</label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-4 text-gray-500">mail</span>
            <input 
              required
              className="w-full h-14 bg-surface-dark border border-white/10 rounded-2xl pl-12 pr-4 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all"
              type="email"
              placeholder="ornek@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-base font-bold ml-1 text-gray-300">Şifre</label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-4 text-gray-500">lock</span>
            <input 
              required
              className="w-full h-14 bg-surface-dark border border-white/10 rounded-2xl pl-12 pr-12 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all"
              type="password"
              placeholder="********"
            />
            <button type="button" className="absolute right-4 text-gray-500"><span className="material-symbols-outlined">visibility_off</span></button>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <Link to="/forgot-password" stroke="text-primary text-sm font-bold hover:underline">Şifremi Unuttum?</Link>
        </div>

        <button 
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 text-black text-lg font-bold h-14 rounded-full shadow-glow transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          Giriş Yap
          <span className="material-symbols-outlined">arrow_forward</span>
        </button>
      </form>

      <footer className="mt-12 text-center z-10">
        <p className="text-gray-400 text-sm font-medium">
          Hesabın yok mu? 
          <Link to="/register" className="text-primary font-bold ml-2 hover:underline">Kayıt Ol</Link>
        </p>
      </footer>
    </div>
  );
};

export default Login;
