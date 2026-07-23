import React from 'react';
import { Navigation, Compass, Heart, MapPin, Search, Sparkles } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  favoritesCount: number;
  showOnlyFavorites: boolean;
  onToggleShowFavorites: () => void;
  userCoords: { lat: number; lng: number } | null;
  onRequestLocation: () => void;
  locationStatus: 'idle' | 'loading' | 'active' | 'denied';
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  favoritesCount,
  showOnlyFavorites,
  onToggleShowFavorites,
  userCoords,
  onRequestLocation,
  locationStatus,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Logo & Title */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 p-0.5 shadow-md shadow-orange-500/20">
                <div className="w-full h-full bg-white rounded-[14px] flex items-center justify-center">
                  <Compass className="w-6 h-6 text-orange-600 animate-spin-slow" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-slate-900 tracking-tight">دليل ألميريا GPS</h1>
                  <span className="bg-amber-100 text-amber-800 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-amber-200/60">
                    Almería
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium">أفضل أماكن التسوق والسياحة مع توجيه GPS مباشر</p>
              </div>
            </div>

            {/* Mobile Favorite Toggle */}
            <button
              onClick={onToggleShowFavorites}
              className={`md:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                showOnlyFavorites
                  ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                  : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showOnlyFavorites ? 'fill-white' : 'fill-rose-500 text-rose-500'}`} />
              <span>المفضلة</span>
              {favoritesCount > 0 && (
                <span className="bg-white text-rose-600 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {favoritesCount}
                </span>
              )}
            </button>
          </div>

          {/* Search bar & Quick Location Button */}
          <div className="flex items-center gap-2.5 flex-1 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="ابحث عن متجر، مول، عطور، أو معلم سياحي..."
                className="w-full pr-10 pl-4 py-2.5 bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 rounded-2xl border border-transparent focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-200 hover:bg-slate-300 rounded-full w-5 h-5 flex items-center justify-center"
                >
                  ✕
                </button>
              )}
            </div>

            {/* GPS Location Permission Button */}
            <button
              onClick={onRequestLocation}
              title={userCoords ? 'موقعك مفعّل' : 'تفعيل GPS لحساب المسافات'}
              className={`flex items-center gap-1.5 px-3 py-2.5 rounded-2xl text-xs font-semibold transition-all border whitespace-nowrap shadow-2xs ${
                userCoords
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : locationStatus === 'loading'
                  ? 'bg-amber-50 text-amber-700 border-amber-200 animate-pulse'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Navigation className={`w-3.5 h-3.5 ${userCoords ? 'text-emerald-600 fill-emerald-600' : 'text-slate-500'}`} />
              <span className="hidden sm:inline">
                {userCoords ? 'موقعك مفعّل' : locationStatus === 'loading' ? 'جاري تحديد موقعك...' : 'تحديد موقعي'}
              </span>
            </button>

            {/* Desktop Favorite Filter Button */}
            <button
              onClick={onToggleShowFavorites}
              className={`hidden md:flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all border shadow-2xs ${
                showOnlyFavorites
                  ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${showOnlyFavorites ? 'fill-white' : 'fill-rose-500 text-rose-500'}`} />
              <span>المفضلة</span>
              {favoritesCount > 0 && (
                <span className={`text-[11px] font-bold px-1.5 py-0.2 rounded-full ${
                  showOnlyFavorites ? 'bg-white text-rose-600' : 'bg-rose-100 text-rose-700'
                }`}>
                  {favoritesCount}
                </span>
              )}
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
