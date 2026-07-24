export type CategoryId =
  | 'all'
  | 'clothing'
  | 'makeup'
  | 'parapharmacy'
  | 'malls'
  | 'supermarkets'
  | 'markets'
  | 'tourist'
  | 'restaurants'
  | 'cafes';

export interface Place {
  id: string;
  name: string;
  spanishName: string;
  category: CategoryId;
  description: string;
  badge?: string;
  rating?: string;
  mapUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  address: string;
  tags: string[];
  image: string;
  phone?: string;
  openingHours?: string;
}

export interface UserNote {
  placeId: string;
  note: string;
  visited: boolean;
  updatedAt: string;
}

export interface CategoryInfo {
  id: CategoryId;
  name: string;
  icon: string;
  color: string;
  badgeBg: string;
  count: number;
}
