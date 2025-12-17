
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { POPULAR_SERVICES } from '../constants';
import { CategoryData } from '../types';
import { getCategories, saveSubscription } from '../store';
import { GoogleGenAI, Type } from "@google/genai";

const REMINDER_OPTIONS = [
  { label: 'Kapat', value: -1 },
  { label: 'Aynı Gün', value: 0 },
  { label: '1 Gün Önce', value: 1 },
  { label: '3 Gün Önce', value: 3 },
  { label: '1 Hafta Önce', value: 7 },
];

const AddSubscription: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [services, setServices] = useState(POPULAR_SERVICES);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [reminderDays, setReminderDays] = useState(1);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [isUpdatingPrices, setIsUpdatingPrices] = useState(false);
  const [showNotificationInfo, setShowNotificationInfo] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    billingDate: new Date().toISOString().split('T')[0],
    planName: ''
  });

  useEffect(() => {
    const cats = getCategories();
    setCategories(cats);
    if (cats.length > 0) setSelectedCatId(cats[0].id);
  }, []);

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('Tarayıcınız bildirim özelliğini desteklemiyor.');
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setPushEnabled(true);
      setShowNotificationInfo(false);
    } else {
      alert('Bildirim izni reddedildi. Ödemelerinizi kaçırmamanız için tarayıcı ayarlarından SmartPay\'e bildirim izni vermenizi öneririz.');
    }
  };

  const handlePushToggle = () => {
    if (!pushEnabled) {
      if (Notification.permission === 'granted') {
        setPushEnabled(true);
      } else {
        setShowNotificationInfo(true);
      }
    } else {
      setPushEnabled(false);
    }
  };

  const refreshPrices = async () => {
    setIsUpdatingPrices(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const serviceNames = services.map(s => s.name).join(', ');
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Find the current monthly subscription prices in Turkey (TL) for these services: ${serviceNames}. 
                   Return only a JSON object where keys are the EXACT service names and values are the monthly prices as numbers. 
                   If a service has multiple plans, use the basic/standard monthly plan price.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: services.reduce((acc, s) => {
              acc[s.name] = { type: Type.NUMBER };
              return acc;
            }, {} as any)
          }
        }
      });

      const updatedPrices = JSON.parse(response.text);
      
      setServices(prev => prev.map(s => ({
        ...s,
        defaultPrice: updatedPrices[s.name] || s.defaultPrice
      })));
      
    } catch (error) {
      console.error("Fiyat çekme hatası:", error);
    } finally {
      setIsUpdatingPrices(false);
    }
  };

  const handleQuickStart = (service: typeof POPULAR_SERVICES[0]) => {
    setFormData({
      ...formData,
      name: service.name,
      price: service.defaultPrice.toString(),
    });
    
    if (service.defaultCategory) {
      const cat = categories.find(c => c.id === service.defaultCategory);
      if (cat) setSelectedCatId(cat.id);
    }
  };

  const handleSave = () => {
    if (!formData.name || !formData.price || !formData.billingDate) return;
    
    const selectedCat = categories.find(c => c.id === selectedCatId);
    
    saveSubscription({
      id: Date.now().toString(),
      name: formData.name,
      price: parseFloat(formData.price),
      currency: 'TL',
      billingDate: formData.billingDate,
      categoryId: selectedCatId,
      icon: selectedCat?.icon || 'star',
      planName: formData.planName,
      color: selectedCat?.color,
      reminderDays: reminderDays,
      pushEnabled: pushEnabled
    });
    
    navigate('/home');
  };

  return (
    <Layout>
      <div className="page-transition min-h-screen pt-12 pb-32 px-6">
        <header className="flex items-center justify-between mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-dark border border-white/5 text-gray-400 hover:text-white transition-all"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-xl font-black">Yeni Abonelik</h2>
          <div className="w-10"></div>
        </header>

        {/* Notification Explanation Modal */}
        {showNotificationInfo && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-6">
            <div className="w-full max-w-sm bg-surface-dark rounded-[2.5rem] p-8 border border-white/10 shadow-2xl animate-slide-up text-center">
              <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                <span className="material-symbols-outlined text-4xl animate-bounce">notifications_active</span>
              </div>
              <h3 className="text-xl font-black mb-4">Bildirimleri Aç</h3>
              <p className="text-gray-400 text-sm font-bold leading-relaxed mb-8">
                Abonelik ödemelerinizi unutmamak ve olası gecikme zamlarından korunmak için size hatırlatıcılar göndermek istiyoruz. Bu sayede bütçenizi çok daha iyi yönetebilirsiniz.
              </p>
              <div className="space-y-3">
                <button 
                  onClick={requestNotificationPermission}
                  className="w-full h-14 bg-primary text-black font-black rounded-2xl shadow-glow active:scale-95 transition-all"
                >
                  İzin Ver ve Etkinleştir
                </button>
                <button 
                  onClick={() => setShowNotificationInfo(false)}
                  className="w-full h-14 bg-white/5 text-gray-500 font-black rounded-2xl hover:text-white transition-all"
                >
                  Daha Sonra
                </button>
              </div>
            </div>
          </div>
        )}

        <section className="mb-10">
          <div className="flex items-center justify-between mb-5 px-1">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-xl">bolt</span>
              <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Hızlı Başlat</h3>
            </div>
            <button 
              onClick={refreshPrices}
              disabled={isUpdatingPrices}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${isUpdatingPrices ? 'bg-white/5 text-gray-600 animate-pulse' : 'bg-primary/10 text-primary hover:bg-primary/20'}`}
            >
              <span className={`material-symbols-outlined text-sm ${isUpdatingPrices ? 'animate-spin' : ''}`}>sync</span>
              {isUpdatingPrices ? 'Güncelleniyor...' : 'Fiyatları Güncelle'}
            </button>
          </div>
          
          <div className="flex overflow-x-auto no-scrollbar gap-5 pb-4 -mx-6 px-6">
            {services.map(service => (
              <button 
                key={service.name} 
                onClick={() => handleQuickStart(service)}
                className="shrink-0 flex flex-col items-center gap-3 group"
              >
                <div 
                  className="w-20 h-20 rounded-[2rem] bg-surface-dark border border-white/5 flex items-center justify-center transition-all group-hover:border-primary group-hover:shadow-glow group-active:scale-90 overflow-hidden p-4 relative"
                >
                   <img 
                    src={service.logo} 
                    alt={service.name} 
                    className="w-full h-full object-contain filter drop-shadow-md"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${service.name}&background=1e2e1a&color=49e619`;
                    }}
                  />
                  <div className="absolute bottom-1 right-1 bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded-lg border border-white/10">
                    <p className="text-[8px] font-black text-primary">{service.defaultPrice} TL</p>
                  </div>
                </div>
                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest group-hover:text-white transition-colors">
                  {service.name}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <div className="flex items-center gap-2 mb-2 px-1">
            <span className="material-symbols-outlined text-gray-500 text-xl">edit_note</span>
            <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Detaylar</h3>
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1">Kategori</label>
            <div className="flex overflow-x-auto no-scrollbar gap-2 pb-2">
              {categories.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => setSelectedCatId(cat.id)}
                  className={`shrink-0 flex items-center gap-2 px-4 py-3 rounded-2xl border transition-all ${selectedCatId === cat.id ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-dark border-white/5 text-gray-500'}`}
                >
                  <span className="material-symbols-outlined text-lg">{cat.icon}</span>
                  <span className="text-[10px] font-black uppercase whitespace-nowrap">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Abonelik Adı</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-4 text-gray-500">label</span>
              <input 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full h-14 bg-surface-dark border border-white/5 rounded-2xl pl-12 pr-4 text-white font-bold focus:border-primary outline-none transition-all placeholder:text-gray-700" 
                placeholder="Örn. Netflix, iCloud" 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Aylık Tutar (TL)</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-4 text-gray-500">payments</span>
                <input 
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  className="w-full h-14 bg-surface-dark border border-white/5 rounded-2xl pl-12 pr-4 text-white font-bold focus:border-primary outline-none" 
                  type="number" 
                  placeholder="0.00" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Ödeme Günü</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-4 text-gray-500">calendar_today</span>
                <input 
                  value={formData.billingDate}
                  onChange={e => setFormData({...formData, billingDate: e.target.value})}
                  className="w-full h-14 bg-surface-dark border border-white/5 rounded-2xl pl-12 pr-4 text-white focus:border-primary outline-none text-xs" 
                  type="date" 
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 p-6 rounded-[2.5rem] bg-surface-dark border border-white/5 shadow-float">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined">notifications_active</span>
                </div>
                <div>
                  <label className="text-xs font-black text-gray-200 uppercase tracking-widest">Ödeme Hatırlatıcısı</label>
                  <p className="text-[9px] text-gray-500 font-bold uppercase mt-0.5">Ödeme gününden önce haber ver</p>
                </div>
              </div>
              <button 
                onClick={handlePushToggle}
                className={`w-12 h-6 rounded-full transition-all relative ${pushEnabled ? 'bg-primary' : 'bg-white/10'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${pushEnabled ? 'left-7 shadow-sm' : 'left-1'}`}></div>
              </button>
            </div>
            
            <p className="text-[10px] text-gray-500 font-medium leading-tight mt-2 px-1">
              * Bildirimleri açarak SmartPay'in size ödeme günlerini hatırlatmasına izin vermiş olursunuz.
            </p>

            <div className="flex flex-wrap gap-2 pt-2">
              {REMINDER_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setReminderDays(opt.value)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all border ${
                    reminderDays === opt.value 
                      ? 'bg-primary text-black border-primary shadow-glow' 
                      : 'bg-white/5 text-gray-400 border-white/5 hover:border-white/20'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-12">
          <button 
            onClick={handleSave}
            className="w-full h-16 bg-primary hover:bg-primary/90 text-black text-lg font-black rounded-[1.5rem] shadow-glow transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            Aboneliği Başlat
            <span className="material-symbols-outlined">check_circle</span>
          </button>
        </div>
      </div>
    </Layout>
  );
};

export default AddSubscription;
