export const API_BASE = import.meta.env.VITE_API_URL || 'https://api.3dstorelink.com/api';

export const getAssetUrl = (url?: string | null): string => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
};

export interface MultilingualText {
  tr?: string;
  en?: string;
  de?: string;
}

export interface BrandDirectoryItem {
  id: string;
  slug?: string;
  name: string;
  logo: string | null;
  sector: string | null;
  website: string | null;
  location: string | null;
  tagline: MultilingualText | null;
  description: MultilingualText | null;
  isVerified: boolean;
  hasBacklink?: boolean;
  modelCount: number;
}

export interface BrandModelItem {
  id: string;
  name: string;
  slug: string;
  description?: string;
  author: string;
  authorId?: string | null;
  authorLogo?: string | null;
  thumbnail?: string | null;
}

export const SECTOR_LABELS: Record<string, { tr: string; en: string; de: string }> = {
  machinery: { tr: 'Endüstriyel Makine', en: 'Industrial Machinery', de: 'Industriemaschinen' },
  furniture: { tr: 'Mobilya & İç Tasarım', en: 'Furniture & Interior', de: 'Möbel & Innendesign' },
  automotive: { tr: 'Otomotiv & Mobilite', en: 'Automotive & Mobility', de: 'Automobil & Mobilität' },
  medical: { tr: 'Medikal & Sağlık', en: 'Medical & Healthcare', de: 'Medizin & Gesundheit' },
  electronics: { tr: 'Elektronik & Donanım', en: 'Electronics & Hardware', de: 'Elektronik & Hardware' },
  architecture: { tr: 'Mimari & Yapı', en: 'Architecture & Construction', de: 'Architektur & Bau' },
  ecommerce: { tr: 'E-Ticaret & Perakende', en: 'E-Commerce & Retail', de: 'E-Commerce & Handel' },
  other: { tr: 'Diğer', en: 'Other', de: 'Sonstiges' },
};

export const getLocalizedText = (obj?: MultilingualText | null, language?: string): string => {
  if (!obj) return '';
  const lang = language?.toLowerCase() || 'tr';
  const primary: 'tr' | 'en' | 'de' = lang.startsWith('de') ? 'de' : lang.startsWith('en') ? 'en' : 'tr';
  return obj[primary]?.trim() || obj.en?.trim() || obj.tr?.trim() || obj.de?.trim() || '';
};
