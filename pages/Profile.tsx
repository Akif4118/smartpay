
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getUser, saveUser } from '../store';
import { User } from '../types';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [avatar, setAvatar] = useState('https://picsum.photos/seed/user1/200');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const currentUser = getUser();
    if (currentUser) {
      setName(currentUser.name);
      setEmail(currentUser.email);
      setPhone(currentUser.phoneNumber || '+90 555 123 45 67');
      setAvatar(currentUser.avatar || 'https://picsum.photos/seed/user1/200');
    }
  }, []);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    const updatedUser: User = {
      name,
      email,
      phoneNumber: phone,
      avatar
    };

    saveUser(updatedUser);
    setIsSaved(true);
    
    setTimeout(() => {
      setIsSaved(false);
      navigate('/settings');
    }, 1000);
  };

  return (
    <Layout showNav={false}>
      <div className="page-transition min-h-screen bg-[#0e160a] px-6 pt-12 pb-10 flex flex-col">
        {/* Hidden File Input */}
        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          accept="image/*" 
          className="hidden" 
        />

        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <button 
            onClick={() => navigate(-1)} 
            className="w-12 h-12 flex items-center justify-center rounded-full bg-[#1e2e1a] text-white transition-all active:scale-90"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-[22px] font-bold text-white">Profil Düzenle</h2>
          <div className="w-12"></div>
        </header>

        {/* Profile Image Section */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative cursor-pointer group" onClick={handleAvatarClick}>
            <div className="w-36 h-36 rounded-full overflow-hidden border-[6px] border-[#1e2e1a] bg-[#d1d5db] transition-transform group-active:scale-95">
              <img 
                src={avatar} 
                alt="Profile" 
                className="w-full h-full object-cover" 
              />
            </div>
            <button className="absolute bottom-1 right-1 w-10 h-10 bg-primary rounded-full flex items-center justify-center border-[4px] border-[#0e160a] shadow-lg pointer-events-none">
              <span className="material-symbols-outlined text-black text-xl font-bold">edit</span>
            </button>
          </div>
          <button 
            onClick={handleAvatarClick}
            className="mt-5 text-primary text-base font-bold tracking-wide hover:opacity-80 transition-opacity"
          >
            Fotoğrafı Değiştir
          </button>
        </div>

        {/* Form Fields */}
        <div className="space-y-6 flex-1">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500 ml-1">Ad Soyad</label>
            <div className="relative">
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-[64px] bg-[#1e2e1a] border-none rounded-[1.2rem] px-6 text-white text-lg font-medium focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-gray-700"
                placeholder="Mert Yılmaz"
              />
              <span className="material-symbols-outlined absolute right-5 top-1/2 -translate-y-1/2 text-gray-500">person</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500 ml-1">E-posta</label>
            <div className="relative">
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-[64px] bg-[#1e2e1a] border-none rounded-[1.2rem] px-6 text-white text-lg font-medium focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-gray-700"
                placeholder="mert.yilmaz@example.com"
              />
              <span className="material-symbols-outlined absolute right-5 top-1/2 -translate-y-1/2 text-gray-500">mail</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500 ml-1">Telefon Numarası</label>
            <div className="relative">
              <input 
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-[64px] bg-[#1e2e1a] border-none rounded-[1.2rem] px-6 text-white text-lg font-medium focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-gray-700"
                placeholder="+90 555 123 45 67"
              />
              <span className="material-symbols-outlined absolute right-5 top-1/2 -translate-y-1/2 text-gray-500">call</span>
            </div>
          </div>

          {/* Change Password Row */}
          <div className="pt-4 pb-6">
            <div className="w-full h-[1px] bg-white/5 mb-6"></div>
            <button 
              onClick={() => navigate('/change-password')}
              className="w-full flex items-center justify-between group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#1e2e1a] rounded-2xl flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined filled text-2xl">lock</span>
                </div>
                <span className="text-lg font-bold text-white">Şifre Değiştir</span>
              </div>
              <span className="material-symbols-outlined text-gray-600 group-hover:text-primary transition-colors">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8">
          <button 
            onClick={handleSave}
            disabled={isSaved}
            className={`w-full h-[72px] rounded-full text-xl font-black transition-all active:scale-95 flex items-center justify-center gap-3 shadow-glow ${
              isSaved ? 'bg-green-600 text-white' : 'bg-primary text-black'
            }`}
          >
            {isSaved ? 'Kaydedildi' : 'Kaydet'}
            <span className="material-symbols-outlined font-black">{isSaved ? 'done_all' : 'check'}</span>
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
