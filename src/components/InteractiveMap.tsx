import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Place } from '../types';
import { getGoogleDirectionsUrl } from '../utils/mapUtils';
import { ExternalLink, Navigation, MapPin } from 'lucide-react';

interface InteractiveMapProps {
  places: Place[];
  selectedPlace: Place | null;
  onSelectPlace: (place: Place) => void;
  userCoords: { lat: number; lng: number } | null;
}

const CATEGORY_COLORS: Record<string, string> = {
  clothing: '#ec4899', // Pink
  makeup: '#a855f7', // Purple
  parapharmacy: '#10b981', // Emerald
  malls: '#2563eb', // Blue
  supermarkets: '#d97706', // Amber/Orange
  markets: '#0891b2', // Cyan/Teal
  tourist: '#0284c7', // Sky
  restaurants: '#f97316', // Orange
  cafes: '#78350f', // Warm Coffee Brown
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  places,
  selectedPlace,
  onSelectPlace,
  userCoords,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<string, L.Marker>>({});

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      // Initialize map centered on Almería city center
      const map = L.map(mapContainerRef.current, {
        center: [36.8381, -2.4597],
        zoom: 13,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear existing markers
    Object.values(markersRef.current).forEach((marker) => (marker as L.Marker).remove());
    markersRef.current = {};

    // Create custom SVG markers for each place
    places.forEach((place) => {
      const color = CATEGORY_COLORS[place.category] || '#6366f1';
      
      const iconHtml = `
        <div style="
          background-color: ${color};
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          border: 3px solid white;
          box-shadow: 0 4px 10px rgba(0,0,0,0.3);
          font-weight: bold;
          font-size: 13px;
          cursor: pointer;
          transition: transform 0.2s ease;
        " class="hover:scale-110">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      `;

      const customIcon = L.divIcon({
        html: iconHtml,
        className: 'custom-leaflet-marker',
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -34],
      });

      const marker = L.marker([place.coordinates.lat, place.coordinates.lng], {
        icon: customIcon,
      }).addTo(map);

      // Create rich Arabic HTML popup
      const popupContent = document.createElement('div');
      popupContent.className = 'p-1 text-right font-sans';
      popupContent.innerHTML = `
        <div style="width: 220px;" class="space-y-2">
          <img src="${place.image}" alt="${place.name}" style="width: 100%; height: 90px; object-fit: cover; border-radius: 8px;" />
          <div>
            <div style="font-weight: 700; font-size: 14px; color: #0f172a;" dir="rtl">${place.name}</div>
            <div style="font-size: 11px; color: #64748b;" dir="ltr" class="text-left">${place.spanishName}</div>
          </div>
          <p style="font-size: 12px; color: #475569; margin: 4px 0;" dir="rtl">${place.description}</p>
          <div style="display: flex; gap: 6px; margin-top: 8px;">
            <a href="${place.mapUrl}" target="_blank" rel="noopener noreferrer" 
               style="flex: 1; background-color: #0284c7; color: white; padding: 6px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 4px;">
              <span>Google Maps</span>
            </a>
            <a href="${getGoogleDirectionsUrl(place)}" target="_blank" rel="noopener noreferrer" 
               style="background-color: #10b981; color: white; padding: 6px 10px; border-radius: 6px; font-size: 11px; font-weight: 600; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 4px;">
              <span>GPS 🧭</span>
            </a>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      marker.on('click', () => {
        onSelectPlace(place);
      });

      markersRef.current[place.id] = marker;
    });

    // Add user location marker if available
    if (userCoords) {
      const userIconHtml = `
        <div style="
          background-color: #2563eb;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 0 0 8px rgba(37, 99, 235, 0.3);
        "></div>
      `;
      const userIcon = L.divIcon({
        html: userIconHtml,
        className: 'user-location-marker',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      const userMarker = L.marker([userCoords.lat, userCoords.lng], { icon: userIcon }).addTo(map);
      userMarker.bindPopup('<div style="font-family: Cairo; text-align: center;"><b>موقعك الحالي 📍</b></div>');
    }

    // Fit bounds if places exist
    if (places.length > 0) {
      const bounds = L.latLngBounds(places.map((p) => [p.coordinates.lat, p.coordinates.lng]));
      if (userCoords) {
        bounds.extend([userCoords.lat, userCoords.lng]);
      }
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [places, userCoords]);

  // Handle zooming to selected place
  useEffect(() => {
    if (selectedPlace && mapInstanceRef.current && markersRef.current[selectedPlace.id]) {
      const map = mapInstanceRef.current;
      const marker = markersRef.current[selectedPlace.id];
      map.setView([selectedPlace.coordinates.lat, selectedPlace.coordinates.lng], 16, { animate: true });
      marker.openPopup();
    }
  }, [selectedPlace]);

  return (
    <div className="relative w-full h-full min-h-[350px] rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full min-h-[350px] z-0" />

      {/* Floating map legend / info */}
      <div className="absolute top-3 right-3 z-10 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl shadow-md border border-slate-200/60 text-xs flex items-center gap-2">
        <MapPin className="w-4 h-4 text-amber-600" />
        <span className="font-semibold text-slate-800">خريطة ألميريا التفاعلية ({places.length} موقع)</span>
      </div>
    </div>
  );
};
