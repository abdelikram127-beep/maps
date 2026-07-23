import React, { useState, useEffect } from 'react';
import { Place } from '../types';
import {
  calculateDistanceKm,
  formatDistance,
  getGoogleDirectionsUrl,
  getAppleMapsUrl,
  getWazeUrl,
  saveUserNote,
  getUserNotesMap,
} from '../utils/mapUtils';
import {
  X,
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
  CheckCircle2,
  Edit3,
  Compass,
} from 'lucide-react';

interface PlaceDetailModalProps {
  place: Place | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  userCoords: { lat: number; lng: number } | null;
  onNotesUpdated: () => void;
}

export const PlaceDetailModal: React.FC<PlaceDetailModalProps> = ({
  place,
  onClose,
  isFavorite,
  onToggleFavorite,
  userCoords,
  onNotesUpdated,
}) => {
  const [noteText, setNoteText] = useState('');
  const [isVisited, setIsVisited] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (place) {
      const notes = getUserNotesMap();
      const current = notes[place.id];
      setNoteText(current?.note || '');
      setIsVisited(current?.visited || false);
    }
  }, [place]);

  if (!place) return null;

  const distanceKm = userCoords
    ? calculateDistanceKm(userCoords.lat, userCoords.lng, place.coordinates.lat, place.coordinates.lng)
    : null;

  const handleSaveNote = () => {
    saveUserNote(place.id, noteText, isVisited);
    setSavedSuccess(true);
    onNotesUpdated();
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(place.mapUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 left-4 z-20 bg-slate-900/60 hover:bg-slate-900 text-white p-2 rounded-full backdrop-blur-md transition-all shadow-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header Image */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-900 shrink-0">
          <img src={place.image} alt={place.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* Top Favorite Toggle */}
          <button
            onClick={() => onToggleFavorite(place.id)}
            className={`absolute top-4 right-4 z-20 p-3 rounded-2xl backdrop-blur-md transition-all border ${
              isFavorite
                ? 'bg-rose-500 text-white border-rose-600 shadow-lg scale-105'
                : 'bg-white/80 hover:bg-white text-slate-800 border-white/60'
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-white' : ''}`} />
          </button>

          {/* Bottom Title on Image */}
          <div className="absolute bottom-4 right-6 left-6 text-white space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-amber-400 text-slate-950 text-xs font-extrabold px-2.5 py-0.5 rounded-lg">
                {place.badge || 'ألميريا'}
              </span>
              {distanceKm !== null && (
                <span className="bg-emerald-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-lg">
                  يبعد {formatDistance(distanceKm)}
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold drop-shadow-md">{place.name}</h2>
            <p className="text-sm text-slate-300 font-sans tracking-wide" dir="ltr">
              {place.spanishName}
            </p>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-800">
          
          {/* Main Action GPS Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href={place.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-2xl shadow-md shadow-blue-600/20 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <span>فتح في Google Maps</span>
              <ExternalLink className="w-4 h-4" />
            </a>

            <a
              href={getGoogleDirectionsUrl(place)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-2xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <Navigation className="w-4 h-4 fill-white" />
              <span>توجيه GPS مباشر</span>
            </a>
          </div>

          {/* Secondary Maps Apps Row */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-600">
            <span className="font-bold">تطبيقات خراط أخرى:</span>
            <div className="flex items-center gap-2">
              <a
                href={getWazeUrl(place)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-sky-100 hover:bg-sky-200 text-sky-800 rounded-xl font-bold transition-all"
              >
                Waze 🚗
              </a>
              <a
                href={getAppleMapsUrl(place)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition-all"
              >
                Apple Maps 🍎
              </a>
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl font-bold transition-all flex items-center gap-1"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedLink ? 'تم النسخ' : 'نسخ الرابط'}</span>
              </button>
            </div>
          </div>

          {/* Description & Info */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 text-base">حول هذا المكان</h3>
            <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {place.description}
            </p>

            {/* Quick Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
              <div className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px]">العنوان:</span>
                  <span className="font-semibold text-slate-800">{place.address}</span>
                </div>
              </div>

              {place.openingHours && (
                <div className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Clock className="w-4 h-4 text-emerald-500 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">ساعات العمل:</span>
                    <span className="font-semibold text-slate-800">{place.openingHours}</span>
                  </div>
                </div>
              )}

              {place.phone && (
                <div className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <Phone className="w-4 h-4 text-blue-500 shrink-0" />
                  <div>
                    <span className="text-slate-400 block text-[10px]">الهاتف:</span>
                    <span className="font-semibold text-slate-800 font-sans" dir="ltr">
                      {place.phone}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <Compass className="w-4 h-4 text-purple-500 shrink-0" />
                <div>
                  <span className="text-slate-400 block text-[10px]">الإحداثيات:</span>
                  <span className="font-semibold text-slate-800 font-sans">
                    {place.coordinates.lat.toFixed(4)}, {place.coordinates.lng.toFixed(4)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Personal Notes & Visited Checkbox */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Edit3 className="w-4 h-4 text-amber-600" />
                <span>ملاحظاتي الخاصة / قائمة الزيارة</span>
              </label>

              {/* Visited Checkbox */}
              <button
                type="button"
                onClick={() => setIsVisited(!isVisited)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  isVisited
                    ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isVisited ? 'تمت الزيارة 🎒' : 'لم أزره بعد'}</span>
              </button>
            </div>

            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="اكتب أي ملاحظة شخصية هنا (مثلاً: اشترت عطور من هنا، أو افتح السبت صباحاً)..."
              rows={3}
              className="w-full p-3 bg-slate-50 text-sm text-slate-900 rounded-xl border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none transition-all"
            />

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={handleSaveNote}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all flex items-center gap-1.5"
              >
                {savedSuccess ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>تم الحفظ بنجاح!</span>
                  </>
                ) : (
                  <span>حفظ الملاحظة</span>
                )}
              </button>

              <span className="text-[11px] text-slate-400">تُحفظ الملاحظات تلقائياً في هاتفك</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
