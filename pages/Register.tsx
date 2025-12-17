
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { saveUser } from '../store';

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Kullanıcı bilgilerini kaydet
    saveUser({
      name: formData.name,
      email: formData.email,
      avatar: `https://picsum.photos/seed/${formData.name}/200`
    });

    // Kayıt sonrası ana sayfaya yönlendir
    navigate('/home');
  };

  return (
    <div className="page-transition relative flex min-h-screen w-full flex-col overflow-hidden max-w-md mx-auto bg-background-dark text-white p-6 justify-center">
      {/* Dekoratif Arkaplan Işıkları */}
      <div className="absolute top-[-10%] left-[-10%] w-[300px] h-[300px] bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[5%] right-[-10%] w-[250px] h-[250px] bg-blue-500/10 rounded-full blur-[80px] pointer-events-none"></div>
      
      <header className="mb-10 z-10">
        <button onClick={() => navigate(-1)} className="mb-6 flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-gray-400 hover:text-white transition-colors">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 className="text-[32px] font-extrabold leading-tight tracking-tight mb-2">Aramıza Katıl</h1>
        <p className="text-gray-400 text-base font-medium">Tüm aboneliklerini tek bir yerden yönetmeye başlamak için hesap oluştur.</p>
      </header>

      <form className="flex flex-col gap-5 z-10" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-xs font-black text-primary uppercase tracking-[0.2em] ml-1">Ad Soyad</label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-4 text-gray-500 text-xl">person</span>
            <input 
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full h-14 bg-surface-dark border border-white/10 rounded-2xl pl-12 pr-4 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-gray-700"
              type="text"
              placeholder="Cem Yılmaz"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] ml-1">E-posta</label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-4 text-gray-500 text-xl">mail</span>
            <input 
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full h-14 bg-surface-dark border border-white/10 rounded-2xl pl-12 pr-4 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-gray-700"
              type="email"
              placeholder="ornek@email.com"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Şifre Oluştur</label>
          <div className="relative flex items-center">
            <span className="material-symbols-outlined absolute left-4 text-gray-500 text-xl">lock</span>
            <input 
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full h-14 bg-surface-dark border border-white/10 rounded-2xl pl-12 pr-12 focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-gray-700"
              type={showPassword ? "text" : "password"}
              placeholder="********"
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 text-gray-500 hover:text-gray-300"
            >
              <span className="material-symbols-outlined">{showPassword ? 'visibility' : 'visibility_off'}</span>
            </button>
          </div>
        </div>

        <div className="flex items-start gap-3 px-1 py-2">
          <input type="checkbox" required className="mt-1 rounded border-white/10 bg-surface-dark text-primary focus:ring-primary" id="terms" />
          <label htmlFor="terms" className="text-xs text-gray-400 leading-relaxed">
            <span className="text-primary font-bold">Kullanım Koşullarını</span> ve <span className="text-primary font-bold">Gizlilik Politikası</span>'nı okudum, onaylıyorum.
          </label>
        </div>

        <button 
          type="submit"
          className="w-full bg-primary hover:bg-primary/90 text-black text-lg font-black h-16 rounded-3xl shadow-glow transition-all active:scale-95 flex items-center justify-center gap-2 mt-2"
        >
          Hesabımı Oluştur
          <span className="material-symbols-outlined">person_add</span>
        </button>
      </form>

      <footer className="mt-10 text-center z-10">
        <p className="text-gray-400 text-sm font-medium">
          Zaten bir hesabın var mı? 
          <Link to="/login" className="text-primary font-black ml-2 hover:underline">Giriş Yap</Link>
        </p>
      </footer>
    </div>
  );
};

export default Register;
