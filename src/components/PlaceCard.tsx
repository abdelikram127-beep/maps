import React from 'react';
import { Place } from '../types';
import {
  calculateDistanceKm,
  formatDistance,
  getGoogleDirectionsUrl,
  getAppleMapsUrl,
  getWazeUrl,
} from '../utils/mapUtils';
import {
  ExternalLink,
  Navigation,
  MapPin,
  Heart,
  Star,
  Clock,
  Phone,
  Share2,
  Copy,
  Check,
  Edit3,
} from 'lucide-react';

interface PlaceCardProps {
  place: Place;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  userCoords: { lat: number; lng: number } | null;
  onOpenDetail: (place: Place) => void;
  userNote?: { note: string; visited: boolean };
}

const CATEGORY_BADGES: Record<string, { label: string; bg: string; text: string; border: string }> = {
  clothing: { label: '👗 متاجر الملابس', bg: 'bg-pink-50', text: 'text-pink-700', border: 'border-pink-200' },
  makeup: { label: '💄 مكياج وعطور', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  parapharmacy: { label: '💊 بارافارماسي', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
  malls: { label: '🏬 مول تجاري', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  supermarkets: { label: '🛒 سوبرماركت', bg: 'bg-amber-50', text: 'text-amber-800', border: 'border-amber-200' },
  markets: { label: '🧺 سوق أسبوعي', bg: 'bg-cyan-50', text: 'text-cyan-800', border: 'border-cyan-200' },
  tourist: { label: '🏛️ مكان سياحي', bg: 'bg-sky-50', text: 'text-sky-800', border: 'border-sky-200' },
  restaurants: { label: '🍽️ مطعم', bg: 'bg-orange-50', text: 'text-orange-800', border: 'border-orange-200' },
  cafes: { label: '☕ مقهى', bg: 'bg-stone-100', text: 'text-stone-800', border: 'border-stone-300' },
};

export const PlaceCard: React.FC<PlaceCardProps> = ({
  place,
  isFavorite,
  onToggleFavorite,
  userCoords,
  onOpenDetail,
  userNote,
}) => {
  const [copied, setCopied] = React.useState(false);

  const categoryStyle = CATEGORY_BADGES[place.category] || {
    label: place.category,
    bg: 'bg-slate-50',
    text: 'text-slate-700',
    border: 'border-slate-200',
  };

  const distanceKm = userCoords
    ? calculateDistanceKm(userCoords.lat, userCoords.lng, place.coordinates.lat, place.coordinates.lng)
    : null;

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(place.mapUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={() => onOpenDetail(place)}
      className="group relative bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-orange-300/80 transition-all duration-300 flex flex-col overflow-hidden cursor-pointer"
    >
      {/* Photo Header */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-100">
        <img
          src={place.image}
          alt={place.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 right-3 left-3 flex items-center justify-between pointer-events-none">
          <span
            className={`px-2.5 py-1 rounded-xl text-xs font-bold border backdrop-blur-md shadow-xs ${categoryStyle.bg} ${categoryStyle.text} ${categoryStyle.border}`}
          >
            {categoryStyle.label}
          </span>

          <div className="flex items-center gap-1.5 pointer-events-auto">
            {/* Visited Indicator */}
            {userNote?.visited && (
              <span className="bg-emerald-500/90 backdrop-blur-md text-white text-[11px] font-bold px-2 py-0.5 rounded-xl flex items-center gap-1 shadow-xs">
                <Check className="w-3 h-3" /> تم زيارته
              </span>
            )}

            {/* Favorite button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(place.id);
              }}
              className={`p-2 rounded-xl backdrop-blur-md transition-all border ${
                isFavorite
                  ? 'bg-rose-500 text-white border-rose-600 shadow-md scale-110'
                  : 'bg-white/80 hover:bg-white text-slate-700 border-white/60 hover:text-rose-500'
              }`}
              title={isFavorite ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-white' : ''}`} />
            </button>
          </div>
        </div>

        {/* Bottom Overlay Info on Image */}
        <div className="absolute bottom-2.5 right-3 left-3 flex items-end justify-between text-white pointer-events-none">
          <div>
            <h3 className="font-bold text-base text-white drop-shadow-sm leading-snug">{place.name}</h3>
            <p className="text-xs text-slate-200 font-sans tracking-wide" dir="ltr">
              {place.spanishName}
            </p>
          </div>

          {/* Rating or Special Badge */}
          {place.badge && (
            <span className="bg-amber-500/90 backdrop-blur-md text-slate-950 font-bold text-[11px] px-2.5 py-1 rounded-xl border border-amber-300/60 shadow-xs flex items-center gap-1">
              <Star className="w-3 h-3 fill-slate-950 text-slate-950" />
              {place.badge}
            </span>
          )}
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        {/* Description */}
        <p className="text-xs text-slate-600 leading-relaxed font-medium line-clamp-2">{place.description}</p>

        {/* Address & Distance */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-1 truncate text-slate-600">
            <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
            <span className="truncate">{place.address}</span>
          </div>

          {distanceKm !== null && (
            <span className="bg-emerald-50 text-emerald-700 font-bold text-[11px] px-2 py-0.5 rounded-lg border border-emerald-200 shrink-0">
              يبعد {formatDistance(distanceKm)}
            </span>
          )}
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1">
          {place.tags.slice(0, 3).map((tag, idx) => (
            <span key={idx} className="bg-slate-100 text-slate-600 text-[10px] font-medium px-2 py-0.5 rounded-md">
              #{tag}
            </span>
          ))}
        </div>

        {/* User note preview if exists */}
        {userNote?.note && (
          <div className="bg-amber-50/80 border border-amber-200/80 rounded-xl p-2 text-xs text-amber-900 flex items-start gap-1.5">
            <Edit3 className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <p className="line-clamp-1 italic font-medium">{userNote.note}</p>
          </div>
        )}

        {/* Actions Bar */}
        <div className="pt-2 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          
          {/* Main Action: Open in Google Maps */}
          <a
            href={place.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl shadow-md shadow-sky-600/20 hover:shadow-lg transition-all flex items-center justify-center gap-1.5 group/btn"
          >
            <span>فتح في Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
          </a>

          {/* GPS Directions button */}
          <a
            href={getGoogleDirectionsUrl(place)}
            target="_blank"
            rel="noopener noreferrer"
            title="تفعيل الاتجاهات والـ GPS"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 px-3 rounded-xl shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all flex items-center justify-center gap-1"
          >
            <Navigation className="w-3.5 h-3.5 fill-white" />
            <span>GPS 🧭</span>
          </a>

          {/* Copy link button */}
          <button
            onClick={handleCopyLink}
            title="نسخ رابط الموقع"
            className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};
