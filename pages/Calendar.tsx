
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { getSubscriptions } from '../store';
import { Subscription } from '../types';

const Calendar: React.FC = () => {
  const navigate = useNavigate();
  const [subs, setSubs] = useState<Subscription[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number>(new Date().getDate());

  useEffect(() => {
    setSubs(getSubscriptions());
  }, []);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const totalDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const monthNames = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"
  ];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(1);
  };

  // Seçili güne ait abonelikleri bul
  // Not: billingDate formatı 'YYYY-MM-DD' varsayılıyor, gün kısmını karşılaştırıyoruz
  const getSubsForDay = (day: number) => {
    return subs.filter(sub => {
      const subDate = new Date(sub.billingDate);
      return subDate.getDate() === day;
    });
  };

  const selectedDaySubs = getSubsForDay(selectedDay);
  const totalDueForSelectedDay = selectedDaySubs.reduce((acc, curr) => acc + curr.price, 0);

  // Takvimde hangi günlerde ödeme var?
  const daysWithPayments = Array.from({ length: totalDays }, (_, i) => {
    const day = i + 1;
    return getSubsForDay(day).length > 0;
  });

  return (
    <Layout>
      <div className="page-transition px-6 pt-12 pb-32">
        <header className="flex items-center justify-between mb-6">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-white/5 transition-colors">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-xl font-bold">Ödeme Takvimi</h2>
          <button 
            onClick={() => {
              setCurrentDate(new Date());
              setSelectedDay(new Date().getDate());
            }} 
            className="text-primary font-bold text-sm bg-primary/10 px-3 py-1.5 rounded-full"
          >
            Bugün
          </button>
        </header>

        <div className="w-full bg-surface-dark rounded-[2.5rem] shadow-float p-6 mb-8 border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <button onClick={handlePrevMonth} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 text-gray-400 hover:text-white transition-all">
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <div className="text-center">
              <h2 className="text-xl font-black text-white">{monthNames[month]}</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">{year}</p>
            </div>
            <button onClick={handleNextMonth} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 text-gray-400 hover:text-white transition-all">
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </div>
          
          <div className="grid grid-cols-7 mb-6">
            {['Pz', 'Pt', 'Sa', 'Çr', 'Pr', 'Cu', 'Ct'].map(day => (
              <div key={day} className="text-center text-[10px] font-black text-gray-600 uppercase tracking-widest">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-y-2">
            {/* Boş günler */}
            {Array.from({ length: startDay }).map((_, i) => (
              <div key={`empty-${i}`} className="h-10"></div>
            ))}
            
            {/* Takvim günleri */}
            {Array.from({ length: totalDays }).map((_, i) => {
              const day = i + 1;
              const hasPayment = daysWithPayments[i];
              const isSelected = selectedDay === day;
              const isToday = new Date().getDate() === day && new Date().getMonth() === month && new Date().getFullYear() === year;

              return (
                <div key={day} className="flex flex-col items-center relative py-1">
                  <button 
                    onClick={() => setSelectedDay(day)}
                    className={`w-10 h-10 flex flex-col items-center justify-center rounded-2xl text-sm transition-all relative ${
                      isSelected 
                        ? 'bg-primary text-black font-black shadow-glow scale-110' 
                        : isToday 
                          ? 'border border-primary/30 text-primary font-bold' 
                          : 'text-gray-400 hover:bg-white/5'
                    }`}
                  >
                    {day}
                    {hasPayment && !isSelected && (
                      <div className="absolute bottom-1.5 w-1 h-1 rounded-full bg-primary shadow-glow"></div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mb-6 flex items-end justify-between px-1">
          <div>
            <h3 className="text-2xl font-black text-white">{selectedDay} {monthNames[month]}</h3>
            <p className="text-sm text-gray-500 font-bold uppercase tracking-wider">Planlanan Ödemeler</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 font-black uppercase tracking-tighter">Günlük Toplam</p>
            <p className="text-xl font-black text-primary">{totalDueForSelectedDay.toLocaleString('tr-TR')} TL</p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {selectedDaySubs.length > 0 ? (
            selectedDaySubs.map((sub) => (
              <div 
                key={sub.id} 
                className="flex items-center justify-between p-4 bg-surface-dark rounded-3xl border border-white/5 shadow-float group hover:border-primary/20 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-black/40 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <span className="material-symbols-outlined text-2xl" style={{ color: sub.color }}>{sub.icon}</span>
                  </div>
                  <div>
                    <h4 className="font-black text-lg text-white leading-none mb-1">{sub.name}</h4>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{sub.planName || 'Standart Plan'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-white">{sub.price} <span className="text-xs font-normal text-gray-500">TL</span></p>
                  <div className="inline-flex items-center gap-1 text-[10px] font-black text-primary uppercase bg-primary/10 px-2 py-1 rounded-lg">
                    <span className="material-symbols-outlined text-[12px]">check_circle</span>
                    Otomatik
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="py-12 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
              <span className="material-symbols-outlined text-5xl text-gray-700 mb-2">event_busy</span>
              <p className="text-gray-500 font-bold">Bu gün için planlanmış bir ödeme yok.</p>
              <p className="text-xs text-gray-600 mt-1 uppercase tracking-widest">Harcama yapmadığın her gün bir kazançtır!</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Calendar;
