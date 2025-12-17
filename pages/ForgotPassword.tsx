
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    // Simüle edilmiş API isteği
    setTimeout(() => {
      setIsLoading(false);
      setIsSent(true);
      setTimeout(() => navigate('/login'), 3000);
    }, 1500);
  };

  return (
    <div className="page-transition relative flex min-h-screen w-full flex-col bg-[#0e160a] text-white p-6 max-w-md mx-auto overflow-hidden">
      {/* Geri Butonu */}
      <header className="pt-6 mb-12">
        <button 
          onClick={() => navigate(-1)} 
          className="flex h-12 w-12 items-center justify-center rounded-full transition-all active:scale-90 hover:bg-white/5"
        >
          <span className="material-symbols-outlined text-3xl">arrow_back</span>
        </button>
      </header>

      <div className="flex-1 flex flex-col items-center">
        {/* İkon Bölümü */}
        <div className="relative mb-12">
          <div className="absolute -inset-6 bg-primary/10 rounded-full blur-2xl animate-pulse"></div>
          <div className="relative w-32 h-32 rounded-full border border-primary/20 bg-primary/5 flex items-center justify-center shadow-[0_0_40px_rgba(73,230,25,0.1)]">
            <div className="w-24 h-24 rounded-full border-2 border-primary/40 flex items-center justify-center">
               <span className="material-symbols-outlined text-primary text-[48px] font-light">lock_reset</span>
            </div>
          </div>
        </div>

        {/* Başlık ve Açıklama */}
        <h1 className="text-[32px] font-black tracking-tight mb-4 text-center">
          Şifremi Unuttum
        </h1>
        <p className="text-gray-400 text-center text-[15px] font-medium leading-relaxed px-4 mb-12">
          Lütfen hesabınıza bağlı e-posta adresinizi girin, size sıfırlama talimatlarını gönderelim.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="w-full space-y-8">
          <div className="space-y-3">
            <label className="text-[15px] font-bold text-gray-300 ml-1">E-posta</label>
            <div className="relative group">
              <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors">mail</span>
              <input 
                required
                type="email"
                placeholder="isim@ornek.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-[68px] bg-[#1e2e1a] border border-white/5 rounded-[1.4rem] pl-14 pr-6 text-white font-medium focus:border-primary/50 outline-none transition-all placeholder:text-gray-600"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={isLoading || isSent}
            className={`w-full h-[72px] rounded-full flex items-center justify-center gap-3 text-lg font-black transition-all active:scale-[0.97] shadow-glow ${
              isSent ? 'bg-green-600 text-white' : 'bg-primary text-black hover:bg-primary/90'
            }`}
          >
            {isLoading ? (
              <span className="material-symbols-outlined animate-spin">sync</span>
            ) : isSent ? (
              <>Bağlantı Gönderildi <span className="material-symbols-outlined">done</span></>
            ) : (
              <>Şifre Sıfırlama Bağlantısı Gönder <span className="material-symbols-outlined">arrow_forward</span></>
            )}
          </button>
        </form>
      </div>

      {/* Footer Alt Link */}
      <footer className="py-10 text-center">
        <p className="text-gray-400 font-medium">
          Şifrenizi hatırladınız mı? 
          <Link to="/login" className="text-primary font-bold ml-2 hover:underline">Giriş Yap</Link>
        </p>
      </footer>
    </div>
  );
};

export default ForgotPassword;
