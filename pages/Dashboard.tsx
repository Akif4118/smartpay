
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getSubscriptions, getUser, getLastPriceUpdate, setLastPriceUpdate, updateSubscription, getCategories } from '../store';
import { Subscription, User, CategoryData } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

type SortKey = 'name' | 'price' | 'date';
type SortDirection = 'asc' | 'desc';

interface Filters {
  categoryId: string;
  minPrice: string;
  maxPrice: string;
  startDate: string;
  endDate: string;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [greeting, setGreeting] = useState('Merhaba');
  const [isAutoUpdating, setIsAutoUpdating] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  
  // Sıralama ve Filtreleme State'leri
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [filters, setFilters] = useState<Filters>({
    categoryId: 'all',
    minPrice: '',
    maxPrice: '',
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    const allSubs = getSubscriptions();
    setSubs(allSubs);
    setCategories(getCategories());
    setUser(getUser());

    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Günaydın');
    else if (hour < 18) setGreeting('İyi Günler');
    else setGreeting('İyi Akşamlar');

    checkBillingReminders(allSubs);

    const lastUpdate = getLastPriceUpdate();
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    if (now - lastUpdate > oneDay && allSubs.length > 0) {
      handleAutoPriceSync(allSubs);
    }
  }, []);

  const checkBillingReminders = (currentSubs: Subscription[]) => {
    const now = new Date();
    const activeNotifications: string[] = [];

    currentSubs.forEach(sub => {
      if (sub.reminderDays !== undefined && sub.reminderDays !== -1) {
        const billingDate = new Date(sub.billingDate);
        const reminderDate = new Date(billingDate);
        reminderDate.setDate(billingDate.getDate() - sub.reminderDays);

        const isReminderDueToday = now.getFullYear() === reminderDate.getFullYear() &&
                                  now.getMonth() === reminderDate.getMonth() &&
                                  now.getDate() === reminderDate.getDate();

        if (now >= reminderDate && now <= billingDate) {
          const diffTime = billingDate.getTime() - now.getTime();
          const daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
          const message = daysLeft === 0 
            ? `Bugün ${sub.name} ödemen var!` 
            : `${sub.name} ödemene ${daysLeft} gün kaldı.`;
          
          activeNotifications.push(message);

          if (isReminderDueToday && sub.pushEnabled && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('SmartPay Hatırlatıcı', { body: message });
          }
        }
      }
    });
    setNotifications(prev => [...new Set([...prev, ...activeNotifications])]);
  };

  const handleAutoPriceSync = async (currentSubs: Subscription[]) => {
    setIsAutoUpdating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const subNames = Array.from(new Set(currentSubs.map(s => s.name)));
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Find current monthly subscription prices in Turkey (TL) for: ${subNames.join(', ')}. Return JSON only.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: subNames.reduce((acc, name) => {
              acc[name] = { type: Type.NUMBER };
              return acc;
            }, {} as any)
          }
        }
      });

      const latestPrices = JSON.parse(response.text);
      const changes: string[] = [];
      let updateCount = 0;

      currentSubs.forEach(sub => {
        const newPrice = latestPrices[sub.name];
        if (newPrice && typeof newPrice === 'number' && newPrice !== sub.price) {
          const updatedSub = { ...sub, price: newPrice };
          updateSubscription(updatedSub);
          changes.push(`${sub.name} güncellendi: ${sub.price} TL → ${newPrice} TL`);
          updateCount++;
        }
      });

      if (updateCount > 0) {
        setSubs(getSubscriptions());
        setNotifications(prev => [...prev, ...changes]);
      }
      setLastPriceUpdate(Date.now());
    } catch (error) {
      console.error("Auto sync failed:", error);
    } finally {
      setIsAutoUpdating(false);
    }
  };

  // Filtreleme ve Sıralama Mantığı
  const filteredAndSortedSubs = useMemo(() => {
    return [...subs]
      .filter(sub => {
        // Kategori Filtresi
        if (filters.categoryId !== 'all' && sub.categoryId !== filters.categoryId) return false;
        
        // Fiyat Aralığı Filtresi
        const min = filters.minPrice ? parseFloat(filters.minPrice) : 0;
        const max = filters.maxPrice ? parseFloat(filters.maxPrice) : Infinity;
        if (sub.price < min || sub.price > max) return false;
        
        // Tarih Aralığı Filtresi
        if (filters.startDate || filters.endDate) {
          const subDate = new Date(sub.billingDate).getTime();
          if (filters.startDate && subDate < new Date(filters.startDate).getTime()) return false;
          if (filters.endDate && subDate > new Date(filters.endDate).getTime()) return false;
        }
        
        return true;
      })
      .sort((a, b) => {
        let comparison = 0;
        if (sortKey === 'name') comparison = a.name.localeCompare(b.name);
        else if (sortKey === 'price') comparison = a.price - b.price;
        else if (sortKey === 'date') comparison = new Date(a.billingDate).getTime() - new Date(b.billingDate).getTime();
        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [subs, sortKey, sortDirection, filters]);

  const totalMonthly = useMemo(() => filteredAndSortedSubs.reduce((acc, curr) => acc + curr.price, 0), [filteredAndSortedSubs]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDirection('asc'); }
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.categoryId !== 'all') count++;
    if (filters.minPrice || filters.maxPrice) count++;
    if (filters.startDate || filters.endDate) count++;
    return count;
  }, [filters]);

  const resetFilters = () => {
    setFilters({
      categoryId: 'all',
      minPrice: '',
      maxPrice: '',
      startDate: '',
      endDate: ''
    });
  };

  return (
    <Layout>
      <div className="page-transition px-6 pt-12 pb-32">
        <header className="flex items-center justify-between mb-8">
          <div>
            <span className="text-gray-400 text-xs font-black uppercase tracking-[0.2em]">{greeting},</span>
            <h2 className="text-2xl font-black tracking-tight text-white mt-1">
              {user ? user.name : 'Misafir'}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {isAutoUpdating && (
              <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 border border-primary/20 rounded-full animate-pulse shadow-glow">
                <span className="material-symbols-outlined text-primary text-sm animate-spin">sync</span>
              </div>
            )}
            <button 
              onClick={() => navigate('/settings')}
              className="w-12 h-12 rounded-2xl overflow-hidden border-2 border-primary/20 bg-surface-dark flex items-center justify-center shadow-lg transition-transform active:scale-90"
            >
              {user?.avatar ? (
                <img src={user.avatar} alt="User" className="w-full h-full object-cover" />
              ) : (
                <span className="material-symbols-outlined text-gray-500">person</span>
              )}
            </button>
          </div>
        </header>

        {notifications.length > 0 && (
          <div className="mb-6 space-y-2">
            {notifications.map((note, idx) => (
              <div key={idx} className="flex items-start gap-4 p-5 bg-surface-dark border border-primary/10 rounded-[1.8rem] animate-slide-up relative overflow-hidden group">
                <div className="absolute left-0 top-0 w-1.5 h-full bg-primary shadow-glow"></div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-gray-200 leading-relaxed">{note}</p>
                </div>
                <button onClick={() => setNotifications(prev => prev.filter((_, i) => i !== idx))} className="text-gray-600 hover:text-white">
                  <span className="material-symbols-outlined text-sm">close</span>
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="relative w-full rounded-[2.5rem] bg-gradient-to-br from-[#1e2e1a] to-[#0e160a] p-8 shadow-2xl mb-10 overflow-hidden group border border-white/5">
          <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/5 blur-3xl group-hover:bg-primary/10 transition-all duration-1000"></div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary backdrop-blur-md border border-primary/20">
                <span className="material-symbols-outlined text-2xl">account_balance_wallet</span>
              </div>
              <p className="text-gray-400 text-xs font-black uppercase tracking-[0.2em]">{activeFiltersCount > 0 ? 'Filtrelenmiş Toplam' : 'Toplam Aylık Yükün'}</p>
            </div>
            {activeFiltersCount > 0 && (
              <button onClick={resetFilters} className="text-[10px] font-black uppercase text-primary bg-primary/10 px-3 py-1.5 rounded-full hover:bg-primary/20 transition-all">Sıfırla</button>
            )}
          </div>
          <p className="text-white text-5xl font-black tracking-tighter mb-4 flex items-baseline gap-2">
            {totalMonthly.toLocaleString('tr-TR')} <span className="text-xl font-normal text-gray-500">TL</span>
          </p>
          <div className="flex items-center gap-2 text-[10px] font-bold text-primary/80">
            <span className="material-symbols-outlined text-[16px]">info</span>
            <span>{filteredAndSortedSubs.length} abonelik gösteriliyor.</span>
          </div>
        </div>

        <section className="mb-10">
          <div className="flex items-center justify-between mb-6 px-1">
            <div className="flex flex-col">
              <h3 className="text-xl font-black tracking-tight leading-none">Aboneliklerim</h3>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Yönet ve Takip Et</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsFilterModalOpen(true)}
                className={`flex items-center justify-center h-10 px-4 rounded-xl border transition-all relative ${activeFiltersCount > 0 ? 'bg-primary border-primary text-black shadow-glow' : 'bg-surface-dark border-white/5 text-gray-400'}`}
              >
                <span className="material-symbols-outlined text-[20px] mr-2">filter_list</span>
                <span className="text-[10px] font-black uppercase tracking-widest">Filtrele</span>
                {activeFiltersCount > 0 && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-white text-black text-[10px] font-black flex items-center justify-center rounded-full shadow-lg border-2 border-background-dark">
                    {activeFiltersCount}
                  </div>
                )}
              </button>
            </div>
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-1 mb-6">
            {[
              { key: 'date', label: 'Tarih', icon: 'calendar_today' },
              { key: 'price', label: 'Fiyat', icon: 'payments' },
              { key: 'name', label: 'İsim', icon: 'sort_by_alpha' }
            ].map(opt => (
              <button 
                key={opt.key}
                onClick={() => toggleSort(opt.key as SortKey)}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${sortKey === opt.key ? 'bg-white/10 text-primary border-primary/30' : 'bg-surface-dark text-gray-400 border-white/5 hover:border-white/20'}`}
              >
                <span className="material-symbols-outlined text-[16px]">{opt.icon}</span>
                {opt.label} {sortKey === opt.key && (sortDirection === 'asc' ? '↑' : '↓')}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            {filteredAndSortedSubs.length > 0 ? (
              filteredAndSortedSubs.map((sub) => (
                <div 
                  key={sub.id}
                  onClick={() => navigate(`/edit/${sub.id}`)}
                  className="flex items-center justify-between p-5 bg-surface-dark rounded-[2rem] border border-white/5 hover:border-primary/30 transition-all cursor-pointer group shadow-sm active:scale-[0.98]"
                >
                  <div className="flex items-center gap-5">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-black/40 group-hover:scale-105 transition-transform border border-white/5 shadow-inner" style={{ borderLeft: `4px solid ${sub.color || '#49e619'}` }}>
                      <span className="material-symbols-outlined text-3xl" style={{ color: sub.color || '#49e619' }}>{sub.icon}</span>
                    </div>
                    <div>
                      <p className="text-lg font-black leading-none mb-2">{sub.name}</p>
                      <div className="flex items-center gap-2">
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                          {new Date(sub.billingDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black">{sub.price} <span className="text-sm font-normal text-gray-500">TL</span></p>
                    {sub.reminderDays !== undefined && sub.reminderDays !== -1 && (
                      <span className="material-symbols-outlined text-sm text-primary animate-pulse mt-1">notifications_active</span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-20 text-center bg-white/5 rounded-[2.5rem] border border-dashed border-white/10">
                <span className="material-symbols-outlined text-5xl text-gray-700 mb-4">search_off</span>
                <p className="text-gray-500 font-bold px-8">Aradığın kriterlerde bir abonelik bulamadık.</p>
                <button onClick={resetFilters} className="mt-6 text-primary text-[10px] font-black uppercase tracking-widest bg-primary/10 px-6 py-3 rounded-xl">Filtreleri Kaldır</button>
              </div>
            )}
          </div>
        </section>

        {/* Gelişmiş Filtreleme Modalı */}
        {isFilterModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn">
            <div className="w-full max-w-md bg-surface-dark rounded-t-[3rem] p-10 shadow-2xl animate-slide-up border-t border-white/10 relative">
              <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-8"></div>
              
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black tracking-tight">Filtreleme Seçenekleri</h3>
                <button onClick={() => setIsFilterModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-gray-400 hover:text-white">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="space-y-8 overflow-y-auto max-h-[70vh] no-scrollbar pb-10">
                {/* Kategori Seçimi */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-1">Kategoriler</label>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => setFilters({...filters, categoryId: 'all'})}
                      className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${filters.categoryId === 'all' ? 'bg-primary text-black border-primary' : 'bg-white/5 text-gray-400 border-white/5'}`}
                    >
                      Hepsi
                    </button>
                    {categories.map(cat => (
                      <button 
                        key={cat.id}
                        onClick={() => setFilters({...filters, categoryId: cat.id})}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${filters.categoryId === cat.id ? 'bg-primary/10 border-primary text-primary shadow-glow' : 'bg-white/5 text-gray-400 border-white/5'}`}
                      >
                        <span className="material-symbols-outlined text-[16px]">{cat.icon}</span>
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fiyat Aralığı */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Fiyat Aralığı (TL)</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <span className="text-[10px] absolute left-4 top-1.5 font-bold text-gray-600">MİN</span>
                      <input 
                        type="number"
                        value={filters.minPrice}
                        onChange={e => setFilters({...filters, minPrice: e.target.value})}
                        className="w-full h-14 bg-black/30 border border-white/10 rounded-2xl pl-4 pr-4 pt-4 text-white font-bold outline-none focus:border-primary transition-all"
                        placeholder="0"
                      />
                    </div>
                    <div className="relative">
                      <span className="text-[10px] absolute left-4 top-1.5 font-bold text-gray-600">MAX</span>
                      <input 
                        type="number"
                        value={filters.maxPrice}
                        onChange={e => setFilters({...filters, maxPrice: e.target.value})}
                        className="w-full h-14 bg-black/30 border border-white/10 rounded-2xl pl-4 pr-4 pt-4 text-white font-bold outline-none focus:border-primary transition-all"
                        placeholder="Sınırsız"
                      />
                    </div>
                  </div>
                </div>

                {/* Tarih Aralığı */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-1">Ödeme Tarihi Aralığı</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <span className="text-[10px] absolute left-4 top-1.5 font-bold text-gray-600">BAŞLANGIÇ</span>
                      <input 
                        type="date"
                        value={filters.startDate}
                        onChange={e => setFilters({...filters, startDate: e.target.value})}
                        className="w-full h-14 bg-black/30 border border-white/10 rounded-2xl pl-4 pr-4 pt-4 text-white text-[11px] font-bold outline-none focus:border-primary transition-all"
                      />
                    </div>
                    <div className="relative">
                      <span className="text-[10px] absolute left-4 top-1.5 font-bold text-gray-600">BİTİŞ</span>
                      <input 
                        type="date"
                        value={filters.endDate}
                        onChange={e => setFilters({...filters, endDate: e.target.value})}
                        className="w-full h-14 bg-black/30 border border-white/10 rounded-2xl pl-4 pr-4 pt-4 text-white text-[11px] font-bold outline-none focus:border-primary transition-all"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4">
                  <button 
                    onClick={resetFilters}
                    className="h-16 rounded-[1.5rem] bg-white/5 text-gray-400 text-sm font-black uppercase tracking-widest hover:text-white transition-all"
                  >
                    Temizle
                  </button>
                  <button 
                    onClick={() => setIsFilterModalOpen(false)}
                    className="h-16 rounded-[1.5rem] bg-primary text-black text-sm font-black uppercase tracking-widest shadow-glow active:scale-95 transition-all"
                  >
                    Uygula
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Dashboard;
