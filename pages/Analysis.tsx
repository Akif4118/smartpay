
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { GoogleGenAI } from "@google/genai";
import { getSubscriptions, getCategories } from '../store';
import { Subscription, CategoryData } from '../types';

interface CategoryTotal {
  id: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
}

const Analysis: React.FC = () => {
  const navigate = useNavigate();
  const [savingTip, setSavingTip] = useState<string>("Harcamaların analiz ediliyor...");
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [categoryBreakdown, setCategoryBreakdown] = useState<CategoryTotal[]>([]);
  const [mostExpensive, setMostExpensive] = useState<Subscription | null>(null);
  const [totalSpent, setTotalSpent] = useState(0);

  useEffect(() => {
    const subs = getSubscriptions();
    const cats = getCategories();
    setSubscriptions(subs);

    const total = subs.reduce((acc, curr) => acc + curr.price, 0);
    setTotalSpent(total);

    // Fix: Moved expensive variable declaration to a broader scope so fetchTip can access it
    let expensiveSub: Subscription | null = null;
    if (subs.length > 0) {
      expensiveSub = [...subs].sort((a, b) => b.price - a.price)[0];
      setMostExpensive(expensiveSub);
    }

    // Kategori dağılımını hesapla
    const breakdown: Record<string, number> = {};
    subs.forEach(sub => {
      breakdown[sub.categoryId] = (breakdown[sub.categoryId] || 0) + sub.price;
    });

    const breakdownList: CategoryTotal[] = Object.entries(breakdown).map(([catId, amount]) => {
      const catInfo = cats.find(c => c.id === catId) || { name: 'Diğer', color: '#9E9E9E' };
      return {
        id: catId,
        name: catInfo.name,
        color: catInfo.color,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0
      };
    }).sort((a, b) => b.amount - a.amount);

    setCategoryBreakdown(breakdownList);

    // AI Tavsiyesi al
    const fetchTip = async () => {
      try {
        // Fix: Use correct initialization as per @google/genai guidelines
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: `Abonelik takip uygulaması için bir finansal tavsiye ver. Toplam harcama: ${total} TL. En yüksek harcama: ${expensiveSub?.name || 'Yok'}. Türkçe dilinde, kısa ve etkileyici olsun.`,
          config: { systemInstruction: "Sen SmartPay uygulamasının akıllı finansal asistanısın." }
        });
        setSavingTip(response.text || "Daha az abonelik, daha çok finansal özgürlük!");
      } catch (e) {
        setSavingTip("Gereksiz abonelikleri iptal ederek ayda yüzlerce lira tasarruf edebilirsin.");
      }
    };
    
    if (total > 0) fetchTip();
  }, []);

  // SVG Grafiği için yay hesaplama (Çevre = 2 * PI * r = 534)
  let cumulativeOffset = 0;
  const CIRCLE_CIRCUMFERENCE = 534;

  return (
    <Layout>
      <div className="page-transition px-6 pt-12 pb-32">
        <header className="flex items-center justify-between mb-8">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-white/5 transition-colors">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-xl font-bold">Harcanan Bakiye Analizi</h2>
          <div className="w-10"></div>
        </header>

        {/* Dinamik Grafik Bölümü */}
        <div className="flex flex-col items-center justify-center mb-12">
          <div className="relative w-72 h-72">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              {/* Arkaplan dairesi */}
              <circle cx="100" cy="100" r="85" fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="18" />
              
              {/* Dinamik segmentler */}
              {categoryBreakdown.map((cat) => {
                const segmentLength = (cat.percentage / 100) * CIRCLE_CIRCUMFERENCE;
                const offset = (cumulativeOffset / 100) * CIRCLE_CIRCUMFERENCE;
                cumulativeOffset += cat.percentage;
                
                return (
                  <circle
                    key={cat.id}
                    cx="100"
                    cy="100"
                    r="85"
                    fill="transparent"
                    stroke={cat.color}
                    strokeWidth="20"
                    strokeDasharray={`${segmentLength} ${CIRCLE_CIRCUMFERENCE}`}
                    strokeDashoffset={-offset}
                    strokeLinecap={cat.percentage > 5 ? "round" : "butt"}
                    className="transition-all duration-1000 ease-out"
                  />
                );
              })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <p className="text-gray-500 text-xs font-black uppercase tracking-widest">Aylık Toplam</p>
              <p className="text-4xl font-black tracking-tighter text-white">{totalSpent.toLocaleString('tr-TR')} <span className="text-sm font-normal text-gray-500">TL</span></p>
              <div className="mt-2 flex items-center gap-1 bg-primary/10 text-primary px-2 py-0.5 rounded-full text-[10px] font-black uppercase">
                <span className="material-symbols-outlined text-[12px]">trending_up</span>
                Aktif Analiz
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mt-8">
            {categoryBreakdown.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2 rounded-2xl bg-surface-dark border border-white/5 px-3 py-1.5 shadow-sm">
                <div className="w-2 h-2 rounded-full shadow-glow" style={{ backgroundColor: cat.color }}></div>
                <p className="text-white text-[11px] font-black uppercase tracking-wider">{cat.name}</p>
                <p className="text-gray-500 text-[11px] font-bold">%{Math.round(cat.percentage)}</p>
              </div>
            ))}
            {categoryBreakdown.length === 0 && (
              <p className="text-gray-600 text-xs font-bold italic">Analiz için yeterli veri yok.</p>
            )}
          </div>
        </div>

        <div className="grid gap-5">
          {/* En Pahalı Abonelik Kartı */}
          {mostExpensive && (
            <div className="rounded-[2.5rem] bg-surface-dark p-6 shadow-float border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-red-500/10 transition-all duration-500"></div>
              <div className="flex items-center gap-2 text-red-500 mb-5">
                <span className="material-symbols-outlined text-sm">priority_high</span>
                <p className="text-[10px] font-black uppercase tracking-[0.2em]">En Yüksek Harcama</p>
              </div>
              <div className="flex items-center gap-5 mb-5">
                <div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110" 
                  style={{ backgroundColor: `${mostExpensive.color}22`, color: mostExpensive.color }}
                >
                  <span className="material-symbols-outlined text-3xl">{mostExpensive.icon}</span>
                </div>
                <div>
                  <p className="text-white text-xl font-black">{mostExpensive.name}</p>
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">{mostExpensive.planName || 'Standart Plan'}</p>
                </div>
              </div>
              <div className="pt-5 border-t border-white/5 flex items-center justify-between">
                <span className="text-gray-500 text-xs font-black uppercase tracking-widest">Aylık Maliyet</span>
                <span className="text-white text-2xl font-black">{mostExpensive.price.toLocaleString('tr-TR')} <span className="text-xs text-gray-500 font-normal">TL</span></span>
              </div>
            </div>
          )}

          {/* Kategori Bazlı Özet Kartları */}
          <div className="rounded-[2.5rem] bg-surface-dark p-6 shadow-float border border-white/5 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
             <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">Harcama Verimliliği</p>
                  <h4 className="text-white text-xl font-black mt-1">Harika İş!</h4>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-primary/20 text-primary flex items-center justify-center shadow-inner">
                  <span className="material-symbols-outlined text-2xl">insights</span>
                </div>
             </div>
             
             <div className="space-y-4">
                {categoryBreakdown.slice(0, 3).map(cat => (
                  <div key={cat.id} className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                      <span className="text-gray-400">{cat.name}</span>
                      <span className="text-white">{cat.amount.toLocaleString('tr-TR')} TL</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-1000 delay-300 shadow-glow" 
                        style={{ backgroundColor: cat.color, width: `${cat.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
             </div>
          </div>

          {/* AI Tip Kutusu */}
          <div className="mt-2 p-5 rounded-3xl bg-white/5 border border-primary/10 flex gap-4 items-start animate-pulse-slow">
             <div className="w-10 h-10 rounded-2xl bg-primary/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-primary text-xl">lightbulb</span>
             </div>
             <div>
               <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">SmartPay Analiz Botu</p>
               <p className="text-sm text-gray-300 font-medium italic leading-relaxed">"{savingTip}"</p>
             </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Analysis;
