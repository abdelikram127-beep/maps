import { Place } from '../types';

/**
 * Calculates Haversine distance in kilometers between two coordinates
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} متر`;
  }
  return `${km} كم`;
}

/**
 * Direct Google Maps Directions link for turn-by-turn navigation
 */
export function getGoogleDirectionsUrl(place: Place): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${place.coordinates.lat},${place.coordinates.lng}&destination_place_id=${encodeURIComponent(place.spanishName)}`;
}

/**
 * Direct Apple Maps link
 */
export function getAppleMapsUrl(place: Place): string {
  return `https://maps.apple.com/?daddr=${place.coordinates.lat},${place.coordinates.lng}&q=${encodeURIComponent(place.spanishName)}`;
}

/**
 * Direct Waze link
 */
export function getWazeUrl(place: Place): string {
  return `https://waze.com/ul?ll=${place.coordinates.lat},${place.coordinates.lng}&navigate=yes`;
}

/**
 * LocalStorage management for Saved / Favorite Places
 */
const FAVORITES_KEY = 'almeria_guide_favorites';

export function getFavorites(): string[] {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteInStorage(id: string): string[] {
  const current = getFavorites();
  const exists = current.includes(id);
  const updated = exists ? current.filter((item) => item !== id) : [...current, id];
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save favorite:', e);
  }
  return updated;
}

/**
 * LocalStorage management for User Notes & Visited Checklist
 */
const NOTES_KEY = 'almeria_guide_user_notes';

export interface PlaceNote {
  note: string;
  visited: boolean;
}

export function getUserNotesMap(): Record<string, PlaceNote> {
  try {
    const saved = localStorage.getItem(NOTES_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

export function saveUserNote(placeId: string, note: string, visited: boolean) {
  const all = getUserNotesMap();
  all[placeId] = { note, visited };
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(all));
  } catch (e) {
    console.error('Failed to save note:', e);
  }
  return all;
}
