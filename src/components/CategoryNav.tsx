import React from 'react';
import { CategoryId } from '../types';
import { CATEGORIES } from '../data/places';
import { Compass, ShoppingBag, Sparkles, HeartPulse, Building2, Castle, Heart, ShoppingCart, Store, Utensils, Coffee } from 'lucide-react';

interface CategoryNavProps {
  selectedCategory: CategoryId;
  onSelectCategory: (id: CategoryId) => void;
  showOnlyFavorites: boolean;
  onToggleShowFavorites: () => void;
  favoritesCount: number;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Compass: <Compass className="w-4 h-4" />,
  ShoppingBag: <ShoppingBag className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4" />,
  HeartPulse: <HeartPulse className="w-4 h-4" />,
  Building2: <Building2 className="w-4 h-4" />,
  Castle: <Castle className="w-4 h-4" />,
  ShoppingCart: <ShoppingCart className="w-4 h-4" />,
  Store: <Store className="w-4 h-4" />,
  Utensils: <Utensils className="w-4 h-4" />,
  Coffee: <Coffee className="w-4 h-4" />,
};

export const CategoryNav: React.FC<CategoryNavProps> = ({
  selectedCategory,
  onSelectCategory,
  showOnlyFavorites,
  onToggleShowFavorites,
  favoritesCount,
}) => {
  return (
    <div className="py-3 px-4 sm:px-6 bg-white/60 border-b border-slate-200/60 overflow-x-auto no-scrollbar">
      <div className="max-w-7xl mx-auto flex items-center gap-2 min-w-max">
        
        {/* All / Category Filter Pills */}
        {CATEGORIES.map((cat) => {
          const isActive = !showOnlyFavorites && selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => {
                if (showOnlyFavorites) onToggleShowFavorites();
                onSelectCategory(cat.id);
              }}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs border ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm scale-[1.02]'
                  : 'bg-white text-slate-700 border-slate-200/90 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span className={isActive ? 'text-amber-400' : 'text-slate-500'}>
                {CATEGORY_ICONS[cat.icon]}
              </span>
              <span>{cat.name}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
                  isActive ? 'bg-slate-800 text-amber-300' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {cat.count}
              </span>
            </button>
          );
        })}

        {/* Favorites pill */}
        <button
          onClick={onToggleShowFavorites}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border shadow-2xs ${
            showOnlyFavorites
              ? 'bg-rose-600 text-white border-rose-600 scale-[1.02]'
              : 'bg-rose-50/70 text-rose-700 border-rose-200 hover:bg-rose-100'
          }`}
        >
          <Heart className={`w-4 h-4 ${showOnlyFavorites ? 'fill-white' : 'fill-rose-500 text-rose-500'}`} />
          <span>المفضلة</span>
          <span
            className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${
              showOnlyFavorites ? 'bg-rose-700 text-white' : 'bg-rose-200/80 text-rose-800'
            }`}
          >
            {favoritesCount}
          </span>
        </button>

      </div>
    </div>
  );
};
