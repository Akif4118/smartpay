
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { CategoryData } from '../types';
import { getCategories, saveCategory, deleteCategory, DEFAULT_CATEGORIES } from '../store';

const ICON_OPTIONS = [
  'movie', 'music_note', 'school', 'terminal', 'fitness_center', 'shopping_cart', 
  'restaurant', 'directions_car', 'home', 'pets', 'star', 'rocket', 'face', 'favorite'
];

const COLOR_OPTIONS = [
  '#49e619', '#E50914', '#1DB954', '#2196F3', '#FFC107', '#9C27B0', 
  '#F44336', '#E91E63', '#00BCD4', '#FF9800', '#795548', '#607D8B'
];

const ManageCategories: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [formState, setFormState] = useState<Partial<CategoryData>>({
    name: '',
    icon: 'star',
    color: '#49e619'
  });

  useEffect(() => {
    setCategories(getCategories());
  }, []);

  const openAddModal = () => {
    setEditingCatId(null);
    setFormState({ name: '', icon: 'star', color: '#49e619' });
    setIsModalOpen(true);
  };

  const openEditModal = (cat: CategoryData) => {
    setEditingCatId(cat.id);
    setFormState({ name: cat.name, icon: cat.icon, color: cat.color });
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!formState.name) return;
    const catToSave: CategoryData = {
      id: editingCatId || Date.now().toString(),
      name: formState.name,
      icon: formState.icon || 'star',
      color: formState.color || '#49e619'
    };
    saveCategory(catToSave);
    setCategories(getCategories());
    setIsModalOpen(false);
    setFormState({ name: '', icon: 'star', color: '#49e619' });
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent opening edit modal
    if (DEFAULT_CATEGORIES.some(c => c.id === id)) {
      return;
    }
    deleteCategory(id);
    setCategories(getCategories());
  };

  const defaultCats = categories.filter(c => DEFAULT_CATEGORIES.some(dc => dc.id === c.id));
  const customCats = categories.filter(c => !DEFAULT_CATEGORIES.some(dc => dc.id === c.id));

  return (
    <Layout>
      <div className="page-transition px-6 pt-12 pb-32">
        <header className="flex items-center justify-between mb-8">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-white/5 transition-colors">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h2 className="text-xl font-bold">Kategorileri Yönet</h2>
          <button 
            onClick={openAddModal}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary hover:bg-primary/30 transition-all"
          >
            <span className="material-symbols-outlined">add</span>
          </button>
        </header>

        {/* Custom Categories Section */}
        <section className="mb-10">
          <div className="flex items-center gap-2 mb-4 px-1">
            <span className="material-symbols-outlined text-primary text-sm">person</span>
            <h3 className="text-sm font-black uppercase tracking-widest text-gray-400">Kategorilerim</h3>
          </div>
          <div className="space-y-3">
            {customCats.length > 0 ? (
              customCats.map(cat => (
                <div 
                  key={cat.id} 
                  onClick={() => openEditModal(cat)}
                  className="flex items-center justify-between p-4 bg-surface-dark rounded-3xl border border-white/10 shadow-float group cursor-pointer hover:border-primary/40 active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-12 h-12 rounded-2xl flex items-center justify-center bg-opacity-20 transition-transform group-hover:scale-105" 
                      style={{ backgroundColor: cat.color + '33', color: cat.color }}
                    >
                      <span className="material-symbols-outlined text-2xl">{cat.icon}</span>
                    </div>
                    <div>
                      <span className="font-bold text-lg block">{cat.name}</span>
                      <span className="text-[10px] text-primary/60 font-bold uppercase">Düzenlemek için dokun</span>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => handleDelete(e, cat.id)}
                    className="w-10 h-10 flex items-center justify-center text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-full transition-all"
                  >
                    <span className="material-symbols-outlined">delete</span>
                  </button>
                </div>
              ))
            ) : (
              <div className="py-8 text-center bg-white/5 rounded-3xl border border-dashed border-white/10">
                <p className="text-gray-500 text-sm font-bold">Henüz özel kategori eklemedin.</p>
              </div>
            )}
          </div>
        </section>

        {/* System Categories Section */}
        <section>
          <div className="flex items-center gap-2 mb-4 px-1">
            <span className="material-symbols-outlined text-gray-600 text-sm">lock</span>
            <h3 className="text-sm font-black uppercase tracking-widest text-gray-600">Sistem Kategorileri</h3>
          </div>
          <div className="space-y-3 opacity-70">
            {defaultCats.map(cat => (
              <div key={cat.id} className="flex items-center justify-between p-4 bg-surface-dark/40 rounded-3xl border border-white/5 grayscale-[0.2]">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-2xl flex items-center justify-center bg-opacity-10" 
                    style={{ backgroundColor: cat.color + '22', color: cat.color }}
                  >
                    <span className="material-symbols-outlined text-2xl">{cat.icon}</span>
                  </div>
                  <span className="font-bold text-gray-400">{cat.name}</span>
                </div>
                <div className="px-3 py-1 bg-white/5 rounded-full">
                  <span className="text-[10px] font-black uppercase tracking-tighter text-gray-600">Sistem</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Modal Overlay for Adding/Editing */}
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 backdrop-blur-md p-4">
            <div className="w-full max-w-md bg-surface-dark rounded-t-[2.5rem] p-8 shadow-2xl animate-slide-up border-t border-white/10">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-2xl font-black">{editingCatId ? 'Kategoriyi Düzenle' : 'Yeni Kategori'}</h3>
                <button 
                  onClick={() => setIsModalOpen(false)} 
                  className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-gray-400 hover:text-white"
                >
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div className="space-y-8">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-primary uppercase tracking-[0.2em] ml-2">Kategori Adı</label>
                  <input 
                    className="w-full h-16 bg-black/30 border border-white/10 rounded-2xl px-6 text-lg focus:border-primary outline-none transition-all placeholder:text-gray-700"
                    placeholder="Örn: Ev Giderleri"
                    value={formState.name}
                    onChange={e => setFormState({...formState, name: e.target.value})}
                  />
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-2">İkon Seç</label>
                  <div className="grid grid-cols-7 gap-3">
                    {ICON_OPTIONS.map(icon => (
                      <button 
                        key={icon}
                        onClick={() => setFormState({...formState, icon})}
                        className={`w-10 h-10 flex items-center justify-center rounded-xl transition-all ${formState.icon === icon ? 'bg-primary text-black shadow-glow' : 'bg-white/5 text-gray-500 hover:bg-white/10'}`}
                      >
                        <span className="material-symbols-outlined text-xl">{icon}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-2">Renk Seç</label>
                  <div className="grid grid-cols-6 gap-4">
                    {COLOR_OPTIONS.map(color => (
                      <button 
                        key={color}
                        onClick={() => setFormState({...formState, color})}
                        className={`h-8 w-full rounded-full border-4 transition-all ${formState.color === color ? 'border-white scale-110 shadow-glow' : 'border-transparent'}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <button 
                  onClick={handleSave}
                  disabled={!formState.name}
                  className="w-full h-16 bg-primary text-black text-lg font-black rounded-3xl shadow-glow active:scale-95 transition-all mt-6 disabled:opacity-50 disabled:shadow-none"
                >
                  {editingCatId ? 'Değişiklikleri Kaydet' : 'Kategoriyi Oluştur'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ManageCategories;
