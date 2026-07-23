import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { CategoryNav } from './components/CategoryNav';
import { PlaceCard } from './components/PlaceCard';
import { InteractiveMap } from './components/InteractiveMap';
import { PlaceDetailModal } from './components/PlaceDetailModal';
import { ItineraryPlanner } from './components/ItineraryPlanner';
import { CategoryId, Place } from './types';
import { PLACES } from './data/places';
import { getFavorites, toggleFavoriteInStorage, getUserNotesMap } from './utils/mapUtils';
import {
  Compass,
  Map as MapIcon,
  LayoutGrid,
  MapPin,
  Sparkles,
  Heart,
  Navigation,
  ListOrdered,
  Info,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'loading' | 'active' | 'denied'>('idle');
  const [selectedDetailPlace, setSelectedDetailPlace] = useState<Place | null>(null);
  const [activeMapPlace, setActiveMapPlace] = useState<Place | null>(null);
  const [showItineraryPlanner, setShowItineraryPlanner] = useState(false);
  const [viewMode, setViewMode] = useState<'split' | 'grid' | 'map'>('split');
  const [notesVersion, setNotesVersion] = useState(0);

  // Load saved favorites on mount
  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  // Request GPS location
  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('denied');
      alert('خدمة تحديد الموقع غير مدعومة في متصفحك');
      return;
    }

    setLocationStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationStatus('active');
      },
      (error) => {
        console.error('Geolocation error:', error);
        setLocationStatus('denied');
        alert('تعذر الوصول إلى موقعك الحقيقي. تأكد من تفعيل صلاحيات أذونات الجي بي إس GPS.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Toggle favorite
  const handleToggleFavorite = (id: string) => {
    const updated = toggleFavoriteInStorage(id);
    setFavorites(updated);
  };

  // User notes map
  const userNotesMap = useMemo(() => {
    return getUserNotesMap();
  }, [notesVersion]);

  // Filtered places logic
  const filteredPlaces = useMemo(() => {
    return PLACES.filter((place) => {
      // Category filter
      if (selectedCategory !== 'all' && place.category !== selectedCategory) {
        return false;
      }

      // Favorite filter
      if (showOnlyFavorites && !favorites.includes(place.id)) {
        return false;
      }

      // Search query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = place.name.toLowerCase().includes(q);
        const matchesSpanish = place.spanishName.toLowerCase().includes(q);
        const matchesDesc = place.description.toLowerCase().includes(q);
        const matchesTags = place.tags.some((t) => t.toLowerCase().includes(q));
        const matchesAddress = place.address.toLowerCase().includes(q);
        return matchesName || matchesSpanish || matchesDesc || matchesTags || matchesAddress;
      }

      return true;
    });
  }, [selectedCategory, searchQuery, showOnlyFavorites, favorites]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased">
      
      {/* App Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        favoritesCount={favorites.length}
        showOnlyFavorites={showOnlyFavorites}
        onToggleShowFavorites={() => setShowOnlyFavorites(!showOnlyFavorites)}
        userCoords={userCoords}
        onRequestLocation={handleRequestLocation}
        locationStatus={locationStatus}
      />

      {/* Category Pills Bar */}
      <CategoryNav
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        showOnlyFavorites={showOnlyFavorites}
        onToggleShowFavorites={() => setShowOnlyFavorites(!showOnlyFavorites)}
        favoritesCount={favorites.length}
      />

      {/* Hero Welcome Banner & Controls Bar */}
      <div className="bg-gradient-to-b from-amber-500/10 via-orange-500/5 to-transparent border-b border-amber-500/10 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>دليل ألميريا للسياحة والتسوق | Almería Map & GPS</span>
            </div>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              جميع الأماكن المحددة مزوّدة بروابط <strong>Google Maps المباشرة</strong> للفتح الفوري على تطبيق الخرائط بنقرة واحدة، مع إمكانية التوجيه المباشر بالـ <strong>GPS</strong>.
            </p>
          </div>

          {/* Quick Toolbar Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* View Mode Switcher */}
            <div className="bg-white p-1 rounded-2xl border border-slate-200 shadow-2xs flex items-center gap-1">
              <button
                onClick={() => setViewMode('split')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === 'split' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
                title="عرض مختلط (بطاقات + خريطة)"
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">مختلط</span>
              </button>

              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === 'grid' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
                title="عرض البطاقات فقط"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">بطاقات</span>
              </button>

              <button
                onClick={() => setViewMode('map')}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  viewMode === 'map' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
                title="عرض الخريطة بالكامل"
              >
                <Compass className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">خريطة</span>
              </button>
            </div>

            {/* Trip Planner Drawer Trigger */}
            <button
              onClick={() => setShowItineraryPlanner(true)}
              className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-2xl shadow-sm shadow-orange-500/20 transition-all flex items-center gap-1.5"
            >
              <ListOrdered className="w-4 h-4" />
              <span>مخطط الرحلة</span>
            </button>
          </div>

        </div>
      </div>

      {/* Main Responsive Grid Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        
        {/* Results Counter & Search Status */}
        <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
          <div>
            تم العثور على <strong className="text-slate-900 font-extrabold">{filteredPlaces.length}</strong> موقع
            {showOnlyFavorites && <span className="text-rose-600 font-bold mr-1">(في قائمة المفضلة)</span>}
          </div>

          {(searchQuery || showOnlyFavorites) && (
            <button
              onClick={() => {
                setSearchQuery('');
                setShowOnlyFavorites(false);
                setSelectedCategory('all');
              }}
              className="text-amber-700 hover:underline font-bold"
            >
              إعادة ضبط الفلاتر
            </button>
          )}
        </div>

        {/* View Mode Router */}
        {viewMode === 'split' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Interactive Map Sticky Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-20 order-1 lg:order-2">
              <InteractiveMap
                places={filteredPlaces}
                selectedPlace={activeMapPlace}
                onSelectPlace={(place) => {
                  setActiveMapPlace(place);
                }}
                userCoords={userCoords}
              />
            </div>

            {/* Places Grid Column */}
            <div className="lg:col-span-7 order-2 lg:order-1">
              {filteredPlaces.length === 0 ? (
                <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-700">
                    <Compass className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900">لم يتم العثور على نتائج</h3>
                  <p className="text-xs text-slate-500">جرب البحث بكلمة مختلفة أو تغيير القسم المختار.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredPlaces.map((place) => (
                    <PlaceCard
                      key={place.id}
                      place={place}
                      isFavorite={favorites.includes(place.id)}
                      onToggleFavorite={handleToggleFavorite}
                      userCoords={userCoords}
                      onOpenDetail={(p) => {
                        setSelectedDetailPlace(p);
                        setActiveMapPlace(p);
                      }}
                      userNote={userNotesMap[place.id]}
                    />
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {viewMode === 'grid' && (
          <div>
            {filteredPlaces.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200/80 space-y-3">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-700">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900">لم يتم العثور على نتائج</h3>
                <p className="text-xs text-slate-500">جرب البحث بكلمة مختلفة أو تغيير القسم المختار.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredPlaces.map((place) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    isFavorite={favorites.includes(place.id)}
                    onToggleFavorite={handleToggleFavorite}
                    userCoords={userCoords}
                    onOpenDetail={(p) => {
                      setSelectedDetailPlace(p);
                      setActiveMapPlace(p);
                    }}
                    userNote={userNotesMap[place.id]}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {viewMode === 'map' && (
          <div className="w-full h-[75vh]">
            <InteractiveMap
              places={filteredPlaces}
              selectedPlace={activeMapPlace}
              onSelectPlace={(place) => {
                setActiveMapPlace(place);
                setSelectedDetailPlace(place);
              }}
              userCoords={userCoords}
            />
          </div>
        )}

      </main>

      {/* Place Detail Modal */}
      <PlaceDetailModal
        place={selectedDetailPlace}
        onClose={() => setSelectedDetailPlace(null)}
        isFavorite={selectedDetailPlace ? favorites.includes(selectedDetailPlace.id) : false}
        onToggleFavorite={handleToggleFavorite}
        userCoords={userCoords}
        onNotesUpdated={() => setNotesVersion((v) => v + 1)}
      />

      {/* Itinerary Planner Modal */}
      {showItineraryPlanner && (
        <ItineraryPlanner allPlaces={PLACES} onClose={() => setShowItineraryPlanner(false)} />
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200/80 py-6 px-4 sm:px-6 text-center text-xs text-slate-500 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">دليل ألميريا للسياحة والتسوق 🗺️</span>
            <span>• جميع الروابط مباشرة ومجهزة للتنقل المباشر على GPS</span>
          </div>
          <div className="text-slate-400">
            Almería, Andalucía, Spain
          </div>
        </div>
      </footer>

    </div>
  );
}
