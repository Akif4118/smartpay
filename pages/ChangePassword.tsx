
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';

const ChangePassword: React.FC = () => {
  const navigate = useNavigate();
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const [isSuccess, setIsSuccess] = useState(false);

  const handleUpdate = () => {
    if (passwords.new.length < 8) return;
    if (passwords.new !== passwords.confirm) return;

    // Simüle edilmiş işlem
    setIsSuccess(true);
    setTimeout(() => {
      navigate('/settings');
    }, 1500);
  };

  return (
    <Layout showNav={false}>
      <div className="page-transition min-h-screen bg-[#0e160a] px-6 pt-12 pb-10 flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <button 
            onClick={() => navigate(-1)} 
            className="w-12 h-12 flex items-center justify-center rounded-full text-white transition-all active:scale-90"
          >
            <span className="material-symbols-outlined text-3xl">chevron_left</span>
          </button>
          <h2 className="text-[22px] font-bold text-white">Şifreyi Değiştir</h2>
          <div className="w-12"></div>
        </header>

        {/* Form */}
        <div className="space-y-8 flex-1">
          {/* Mevcut Şifre */}
          <div className="space-y-3">
            <label className="text-base font-medium text-gray-300 ml-1">Mevcut Şifre</label>
            <div className="relative">
              <input 
                type={showCurrent ? "text" : "password"}
                value={passwords.current}
                onChange={(e) => setPasswords({...passwords, current: e.target.value})}
                className="w-full h-[64px] bg-transparent border border-white/10 rounded-[1.2rem] px-6 text-white text-lg focus:border-primary outline-none transition-all tracking-widest"
                placeholder="........"
              />
              <button 
                type="button"
                onClick={() => setShowCurrent(!showCurrent)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500"
              >
                <span className="material-symbols-outlined">{showCurrent ? 'visibility' : 'visibility_off'}</span>
              </button>
            </div>
          </div>

          {/* Yeni Şifre */}
          <div className="space-y-3">
            <label className="text-base font-medium text-gray-300 ml-1">Yeni Şifre</label>
            <div className="relative">
              <input 
                type={showNew ? "text" : "password"}
                value={passwords.new}
                onChange={(e) => setPasswords({...passwords, new: e.target.value})}
                className="w-full h-[64px] bg-transparent border border-white/10 rounded-[1.2rem] px-6 text-white text-lg focus:border-primary outline-none transition-all tracking-widest"
                placeholder="........"
              />
              <button 
                type="button"
                onClick={() => setShowNew(!showNew)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500"
              >
                <span className="material-symbols-outlined">{showNew ? 'visibility' : 'visibility_off'}</span>
              </button>
            </div>
            <div className="flex items-center gap-2 text-gray-500 text-[13px] ml-1">
              <span className="material-symbols-outlined text-[18px]">info</span>
              <span>Şifreniz en az 8 karakter olmalıdır.</span>
            </div>
          </div>

          {/* Yeni Şifre Tekrar */}
          <div className="space-y-3">
            <label className="text-base font-medium text-gray-300 ml-1">Yeni Şifre Tekrar</label>
            <div className="relative">
              <input 
                type={showConfirm ? "text" : "password"}
                value={passwords.confirm}
                onChange={(e) => setPasswords({...passwords, confirm: e.target.value})}
                className="w-full h-[64px] bg-transparent border border-white/10 rounded-[1.2rem] px-6 text-white text-lg focus:border-primary outline-none transition-all tracking-widest"
                placeholder="........"
              />
              <button 
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-500"
              >
                <span className="material-symbols-outlined">{showConfirm ? 'visibility' : 'visibility_off'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Update Button */}
        <div className="mt-8">
          <button 
            onClick={handleUpdate}
            disabled={isSuccess}
            className={`w-full h-[68px] rounded-[1.2rem] text-lg font-bold transition-all active:scale-95 flex items-center justify-center shadow-glow ${
              isSuccess ? 'bg-green-600 text-white' : 'bg-primary text-black'
            }`}
          >
            {isSuccess ? 'Güncellendi!' : 'Şifreyi Güncelle'}
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default ChangePassword;
