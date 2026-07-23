import React, { useState } from 'react';
import { Place } from '../types';
import {
  Navigation,
  ExternalLink,
  Trash2,
  Plus,
  Compass,
  ArrowDown,
  MapPin,
  ListOrdered,
  X,
  Share2,
} from 'lucide-react';

interface ItineraryPlannerProps {
  allPlaces: Place[];
  onClose: () => void;
}

export const ItineraryPlanner: React.FC<ItineraryPlannerProps> = ({ allPlaces, onClose }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(['torrecardenas-mall', 'sephora-elcorte', 'alcazaba-almeria']);

  const selectedPlaces = selectedIds
    .map((id) => allPlaces.find((p) => p.id === id))
    .filter((p): p is Place => p !== undefined);

  const availablePlaces = allPlaces.filter((p) => !selectedIds.includes(p.id));

  const handleAdd = (id: string) => {
    setSelectedIds([...selectedIds, id]);
  };

  const handleRemove = (id: string) => {
    setSelectedIds(selectedIds.filter((pId) => pId !== id));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const next = [...selectedIds];
    const temp = next[index - 1];
    next[index - 1] = next[index];
    next[index] = temp;
    setSelectedIds(next);
  };

  // Generate multi-stop Google Maps URL
  const generateMultiStopMapUrl = () => {
    if (selectedPlaces.length === 0) return '#';
    if (selectedPlaces.length === 1) return selectedPlaces[0].mapUrl;

    const origin = `${selectedPlaces[0].coordinates.lat},${selectedPlaces[0].coordinates.lng}`;
    const destination = `${selectedPlaces[selectedPlaces.length - 1].coordinates.lat},${selectedPlaces[selectedPlaces.length - 1].coordinates.lng}`;
    const waypoints = selectedPlaces
      .slice(1, -1)
      .map((p) => `${p.coordinates.lat},${p.coordinates.lng}`)
      .join('|');

    return `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${destination}${
      waypoints ? `&waypoints=${waypoints}` : ''
    }`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl max-h-[85vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/20 backdrop-blur-md rounded-xl">
              <ListOrdered className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-extrabold text-lg">مخطط جولة ألميريا اليومية 🧭</h2>
              <p className="text-xs text-amber-100">رتب الأماكن التي تود زيارتها واحصل على مسار GPS متصل</p>
            </div>
          </div>

          <button onClick={onClose} className="p-2 bg-white/20 hover:bg-white/30 rounded-full text-white transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1">
          
          {/* Selected Itinerary List */}
          <div className="space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center justify-between">
              <span>خطتك اليومية ({selectedPlaces.length} محطات)</span>
              {selectedPlaces.length > 0 && (
                <button
                  onClick={() => setSelectedIds([])}
                  className="text-xs text-rose-600 hover:underline font-semibold"
                >
                  مسح الكل
                </button>
              )}
            </h3>

            {selectedPlaces.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 text-slate-500 text-xs">
                لم تقم بتبويب أي أماكن في الجولة بعد. اختر من القائمة أدناه لإضافة محطة!
              </div>
            ) : (
              <div className="space-y-2">
                {selectedPlaces.map((place, idx) => (
                  <React.Fragment key={place.id}>
                    <div className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-amber-50/50 rounded-2xl border border-slate-200/80 transition-all">
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-xl bg-amber-500 text-slate-950 font-extrabold text-xs flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div>
                          <h4 className="font-bold text-xs text-slate-900">{place.name}</h4>
                          <span className="text-[10px] text-slate-500" dir="ltr">{place.spanishName}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        {idx > 0 && (
                          <button
                            onClick={() => handleMoveUp(idx)}
                            className="text-xs p-1.5 text-slate-500 hover:text-slate-800 bg-slate-200 rounded-lg"
                            title="تقديم ترتيب المحطة"
                          >
                            ↑
                          </button>
                        )}
                        <button
                          onClick={() => handleRemove(place.id)}
                          className="p-1.5 text-rose-500 hover:bg-rose-100 rounded-lg transition-all"
                          title="حذف من الخطة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {idx < selectedPlaces.length - 1 && (
                      <div className="flex justify-center -my-1">
                        <ArrowDown className="w-4 h-4 text-amber-500/70" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>

          {/* Add More Places Dropdown / List */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <h4 className="font-bold text-xs text-slate-700">إضافة أماكن أخرى للجولة:</h4>
            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
              {availablePlaces.map((place) => (
                <div
                  key={place.id}
                  onClick={() => handleAdd(place.id)}
                  className="flex items-center justify-between p-2.5 bg-white hover:bg-amber-50 border border-slate-200 rounded-xl cursor-pointer transition-all text-xs"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-amber-600" />
                    <span className="font-semibold text-slate-800">{place.name}</span>
                  </div>
                  <span className="text-amber-600 font-bold flex items-center gap-1 text-[11px]">
                    <Plus className="w-3.5 h-3.5" /> إدخال للجولة
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Footer Action */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <a
            href={generateMultiStopMapUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className={`w-full py-3 px-4 rounded-2xl font-bold text-xs text-white text-center flex items-center justify-center gap-2 shadow-md transition-all ${
              selectedPlaces.length > 0
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-emerald-600/20'
                : 'bg-slate-300 pointer-events-none'
            }`}
          >
            <Navigation className="w-4 h-4 fill-white" />
            <span>تشغيل مسار الجولة المتكامل على Google Maps 🚀</span>
          </a>
        </div>

      </div>
    </div>
  );
};
