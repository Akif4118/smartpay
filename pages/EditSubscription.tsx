
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { CategoryData } from '../types';
import { getCategories, getSubscriptionById, updateSubscription, deleteSubscription } from '../store';

const REMINDER_OPTIONS = [
  { label: 'Kapat', value: -1 },
  { label: 'Aynı Gün', value: 0 },
  { label: '1 Gün Önce', value: 1 },
  { label: '3 Gün Önce', value: 3 },
  { label: '1 Hafta Önce', value: 7 },
];

const EditSubscription: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [selectedCatId, setSelectedCatId] = useState('');
  const [reminderDays, setReminderDays] = useState(1);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showNotificationInfo, setShowNotificationInfo] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    billingDate: '',
    planName: ''
  });

  useEffect(() => {
    const cats = getCategories();
    setCategories(cats);
    
    if (id) {
      const sub = getSubscriptionById(id);
      if (sub) {
        setFormData({
          name: sub.name,
          price: sub.price.toString(),
          billingDate: sub.billingDate,
          planName: sub.planName || ''
        });
        setSelectedCatId(sub.categoryId);
        setReminderDays(sub.reminderDays ?? 1);
        setPushEnabled(sub.pushEnabled ?? false);
      } else {
        navigate('/home');
      }
    }
  }, [id, navigate]);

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

  const handleUpdate = () => {
    if (!id || !formData.name || !formData.price || !formData.billingDate) return;
    
    const selectedCat = categories.find(c => c.id === selectedCatId);
    
    updateSubscription({
      id: id,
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

  const handleInitialDeleteClick = () => {
    setShowConfirmDelete(true);
    setTimeout(() => setShowConfirmDelete(false), 5000);
  };

  const handleFinalDelete = () => {
    if (!id) return;
    setIsDeleting(true);
    
    setTimeout(() => {
      deleteSubscription(id);
      navigate('/home', { replace: true });
    }, 800);
  };

  const selectedCat = categories.find(c => c.id === selectedCatId);

  return (
    <Layout>
      <div className="page-transition min-h-screen pt-12 pb-32 px-6">
        <header className="flex items-center justify-between mb-8">
          <button 
            type="button"
            onClick={() => navigate(-1)} 
            className="w-10 h-10 flex items-center justify-center rounded-full bg-surface-dark border border-white/5 text-gray-400 hover:text-white transition-all"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-xl font-black">Aboneliği Yönet</h2>
          <div className="w-10"></div>
        </header>

        {/* Notification Explanation Modal */}
        {showNotificationInfo && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-6">
            <div className="w-full max-w-sm bg-surface-dark rounded-[2.5rem] p-8 border border-white/10 shadow-2xl animate-slide-up text-center">
              <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
                <span className="material-symbols-outlined text-4xl animate-bounce">notifications_active</span>
              </div>
              <h3 className="text-xl font-black mb-4">Bildirimleri Yönet</h3>
              <p className="text-gray-400 text-sm font-bold leading-relaxed mb-8">
                Hatırlatıcıları etkinleştirerek ödemelerinizi vaktinde yapabilir ve aboneliklerinizi daha güvenli bir şekilde takip edebilirsiniz.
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
                  Kapat
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="mb-8 p-6 rounded-[2rem] bg-surface-dark border border-white/5 flex items-center gap-5 shadow-float">
          <div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg" 
            style={{ backgroundColor: `${selectedCat?.color || '#49e619'}22`, color: selectedCat?.color || '#49e619' }}
          >
            <span className="material-symbols-outlined text-3xl">{selectedCat?.icon || 'star'}</span>
          </div>
          <div>
            <h3 className="text-xl font-black leading-tight">{formData.name || 'İsimsiz'}</h3>
            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{selectedCat?.name || 'Kategorisiz'}</p>
          </div>
        </div>

        <section className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1">Güncel Fiyat (TL)</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-4 text-gray-500">payments</span>
                <input 
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  className="w-full h-14 bg-surface-dark border border-white/5 rounded-2xl pl-12 pr-4 text-white font-bold focus:border-primary outline-none transition-all" 
                  type="number" 
                  placeholder="0.00" 
                />
              </div>
            </div>
            <div className="space-y-1.5">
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

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Plan / Paket Detayı</label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-4 top-4 text-gray-500">inventory_2</span>
              <input 
                value={formData.planName}
                onChange={e => setFormData({...formData, planName: e.target.value})}
                className="w-full h-14 bg-surface-dark border border-white/5 rounded-2xl pl-12 pr-4 text-white focus:border-primary outline-none transition-all" 
                placeholder="Örn. Premium Paket" 
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Kategori Değiştir</label>
            <div className="flex overflow-x-auto no-scrollbar gap-2 pb-2">
              {categories.map(cat => (
                <button 
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCatId(cat.id)}
                  className={`shrink-0 px-4 py-3 rounded-2xl border transition-all flex items-center gap-2 ${selectedCatId === cat.id ? 'bg-primary/10 border-primary text-primary' : 'bg-surface-dark border-white/5 text-gray-500'}`}
                >
                  <span className="material-symbols-outlined text-sm">{cat.icon}</span>
                  <span className="text-[10px] font-black uppercase whitespace-nowrap">{cat.name}</span>
                </button>
              ))}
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
                  <p className="text-[9px] text-gray-500 font-bold uppercase mt-0.5">Anlık bildirim tercihini değiştir</p>
                </div>
              </div>
              <button 
                onClick={handlePushToggle}
                className={`w-12 h-6 rounded-full transition-all relative ${pushEnabled ? 'bg-primary' : 'bg-white/10'}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${pushEnabled ? 'left-7 shadow-sm' : 'left-1'}`}></div>
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2 pt-2">
              {REMINDER_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  type="button"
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

        <div className="mt-12 space-y-4">
          <button 
            type="button"
            onClick={handleUpdate}
            className="w-full h-16 bg-primary hover:bg-primary/90 text-black text-lg font-black rounded-[1.5rem] shadow-glow transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            Güncellemeleri Kaydet
            <span className="material-symbols-outlined">save</span>
          </button>
          
          <div className="p-1 rounded-[1.8rem] bg-red-500/5 border border-red-500/10 overflow-hidden">
            {!showConfirmDelete ? (
              <button 
                type="button"
                onClick={handleInitialDeleteClick}
                className="w-full h-16 hover:bg-red-500/10 text-red-500 text-sm font-black uppercase tracking-widest rounded-[1.5rem] transition-all active:scale-95 flex flex-col items-center justify-center leading-none"
              >
                <span>Aboneliği İptal Et / Sil</span>
                <span className="text-[9px] text-red-500/60 mt-1">Artık bu hizmeti kullanmıyorum</span>
              </button>
            ) : (
              <button 
                type="button"
                disabled={isDeleting}
                onClick={handleFinalDelete}
                className={`w-full h-16 bg-red-600 text-white text-sm font-black uppercase tracking-widest rounded-[1.5rem] transition-all active:scale-95 flex items-center justify-center gap-3 ${isDeleting ? 'opacity-70 grayscale cursor-not-allowed' : 'animate-pulse'}`}
              >
                {isDeleting ? (
                  <>
                    <span className="material-symbols-outlined animate-spin">refresh</span>
                    Siliniyor...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined">warning</span>
                    Evet, Aboneliği Sil
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default EditSubscription;
