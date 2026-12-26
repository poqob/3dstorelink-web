import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import LanguageDropdown from '../components/LanguageDropdown';
import { Search, Building2, User, BadgeCheck, ExternalLink, MapPin, Box, X, ArrowRight } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'https://api.3dstorelink.com/api';

const getAssetUrl = (url?: string | null) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE}${url.startsWith('/') ? '' : '/'}${url}`;
};

interface MultilingualText {
  tr?: string;
  en?: string;
  de?: string;
}

interface BrandDirectoryItem {
  id: string;
  name: string;
  logo: string | null;
  sector: string | null;
  website: string | null;
  location: string | null;
  tagline: MultilingualText | null;
  description: MultilingualText | null;
  isVerified: boolean;
  modelCount: number;
}

interface CommunityModel {
  id: string;
  name: string;
  slug: string;
  description?: string;
  authorId?: string | null;
  thumbnail?: string | null;
}

const SECTOR_LABELS: Record<string, { tr: string; en: string; de: string }> = {
  machinery: { tr: 'Endüstriyel Makine', en: 'Industrial Machinery', de: 'Industriemaschinen' },
  furniture: { tr: 'Mobilya & İç Tasarım', en: 'Furniture & Interior', de: 'Möbel & Innendesign' },
  automotive: { tr: 'Otomotiv & Mobilite', en: 'Automotive & Mobility', de: 'Automobil & Mobilität' },
  medical: { tr: 'Medikal & Sağlık', en: 'Medical & Healthcare', de: 'Medizin & Gesundheit' },
  electronics: { tr: 'Elektronik & Donanım', en: 'Electronics & Hardware', de: 'Elektronik & Hardware' },
  architecture: { tr: 'Mimari & Yapı', en: 'Architecture & Construction', de: 'Architektur & Bau' },
  ecommerce: { tr: 'E-Ticaret & Perakende', en: 'E-Commerce & Retail', de: 'E-Commerce & Handel' },
  other: { tr: 'Diğer', en: 'Other', de: 'Sonstiges' },
};

const getLocalizedText = (obj?: MultilingualText | null, language?: string): string => {
  if (!obj) return '';
  const lang = language?.toLowerCase() || 'tr';
  const primary: 'tr' | 'en' | 'de' = lang.startsWith('de') ? 'de' : lang.startsWith('en') ? 'en' : 'tr';
  return obj[primary]?.trim() || obj.en?.trim() || obj.tr?.trim() || obj.de?.trim() || '';
};

function BrandDetailModal({
  brand,
  models,
  modelsPath,
  sectorLabel,
  tagline,
  description,
  copy,
  onClose,
}: {
  brand: BrandDirectoryItem;
  models: CommunityModel[];
  modelsPath: string;
  sectorLabel: string;
  tagline: string;
  description: string;
  copy: {
    verifiedPartner: string;
    aboutBrand: string;
    visitWebsite: string;
    brandModels: string;
    noBrandModels: string;
    viewAllModels: string;
    inspect3d: string;
  };
  onClose: () => void;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#0e0e11] rounded-2xl overflow-hidden shadow-2xl border border-white/10 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-white/10 bg-[#111115]">
          <div className="flex items-center gap-4 min-w-0">
            {brand.logo ? (
              <img
                src={getAssetUrl(brand.logo)}
                alt={brand.name}
                className="w-16 h-16 rounded-2xl object-contain bg-white/95 p-1.5 shrink-0"
              />
            ) : (
              <span className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-lg font-bold text-white shrink-0">
                {brand.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-white font-black text-xl sm:text-2xl truncate">{brand.name}</h3>
                {brand.isVerified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    {copy.verifiedPartner}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs text-gray-400 mt-1">
                {sectorLabel && (
                  <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-zinc-300">
                    {sectorLabel}
                  </span>
                )}
                {brand.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {brand.location}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {(tagline || description || brand.website) && (
            <div className="rounded-xl bg-white/[0.03] border border-white/10 p-5 space-y-3">
              <span className="block text-[10px] font-mono uppercase tracking-wider text-gray-400">
                {copy.aboutBrand}
              </span>
              {tagline && <p className="text-sm font-semibold text-blue-300">{tagline}</p>}
              {description && (
                <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-line">{description}</p>
              )}
              {brand.website && (
                <div className="pt-2">
                  <a
                    href={brand.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 px-3.5 py-2 rounded-lg transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {copy.visitWebsite}
                  </a>
                </div>
              )}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-mono uppercase tracking-wider text-gray-400 font-bold">
                {copy.brandModels} ({models.length})
              </h4>
              <Link
                to={`${modelsPath}?brand=${encodeURIComponent(brand.id)}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300"
              >
                <span>{copy.viewAllModels}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {models.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-gray-500">
                {copy.noBrandModels}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {models.slice(0, 6).map((m) => (
                  <a
                    key={m.id}
                    href={`https://view.3dstorelink.com/${m.slug}?autoRotate=1&bgColor=111111&showControls=1&enableAR=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group rounded-xl border border-white/10 bg-[#141418] hover:border-white/30 overflow-hidden transition flex flex-col"
                  >
                    <div className="h-32 bg-[#09090b] flex items-center justify-center overflow-hidden relative">
                      {m.thumbnail ? (
                        <img
                          src={getAssetUrl(m.thumbnail)}
                          alt={m.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <Box className="w-8 h-8 text-zinc-700" />
                      )}
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/70 text-[10px] text-white opacity-0 group-hover:opacity-100 transition">
                        {copy.inspect3d}
                      </span>
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-semibold text-white truncate">{m.name}</p>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BrandsPage() {
  const { i18n } = useTranslation();
  const isTr = !i18n.language || i18n.language.startsWith('tr');
  const isDe = i18n.language?.startsWith('de');
  const langKey: 'tr' | 'en' | 'de' = isTr ? 'tr' : isDe ? 'de' : 'en';

  const homePath = isTr ? '/' : isDe ? '/de/' : '/en/';
  const blogPath = isTr ? '/blog/' : isDe ? '/de/blog/' : '/en/blog/';
  const modelsPath = isTr ? '/modeller/' : isDe ? '/de/modelle/' : '/en/models/';
  const brandsPath = isTr ? '/markalar/' : isDe ? '/de/marken/' : '/en/brands/';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSector, setSelectedSector] = useState<string | null>(null);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [selectedBrand, setSelectedBrand] = useState<BrandDirectoryItem | null>(null);

  const { data: brandsData, isLoading } = useQuery({
    queryKey: ['public-brands'],
    queryFn: () => api.get('/v1/models/community/brands').then((r) => r.data),
  });

  const { data: modelsData } = useQuery({
    queryKey: ['all-community-models'],
    queryFn: () => api.get('/v1/models/community/all', { params: { page: 1, limit: 200 } }).then((r) => r.data),
  });

  const brands: BrandDirectoryItem[] = useMemo(() => {
    const raw: BrandDirectoryItem[] = brandsData?.data || [];
    return [...raw].sort((a, b) => a.name.localeCompare(b.name, langKey, { sensitivity: 'base' }));
  }, [brandsData, langKey]);

  const allModels: CommunityModel[] = modelsData?.data || [];

  const availableSectors = useMemo(() => {
    const set = new Set<string>();
    for (const b of brands) {
      if (b.sector && SECTOR_LABELS[b.sector]) set.add(b.sector);
    }
    return Array.from(set);
  }, [brands]);

  const availableLetters = useMemo(() => {
    const set = new Set<string>();
    for (const b of brands) {
      const ch = b.name.trim().charAt(0).toLocaleUpperCase(langKey);
      if (ch) set.add(ch);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, langKey));
  }, [brands, langKey]);

  const filteredBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return brands.filter((b) => {
      if (selectedSector && b.sector !== selectedSector) return false;
      if (selectedLetter) {
        const first = b.name.trim().charAt(0).toLocaleUpperCase(langKey);
        if (first !== selectedLetter) return false;
      }
      if (!q) return true;
      const tagline = getLocalizedText(b.tagline, i18n.language).toLowerCase();
      const desc = getLocalizedText(b.description, i18n.language).toLowerCase();
      const sectorText = b.sector && SECTOR_LABELS[b.sector] ? SECTOR_LABELS[b.sector][langKey].toLowerCase() : '';
      return (
        b.name.toLowerCase().includes(q) ||
        (b.location && b.location.toLowerCase().includes(q)) ||
        tagline.includes(q) ||
        desc.includes(q) ||
        sectorText.includes(q)
      );
    });
  }, [brands, searchQuery, selectedSector, selectedLetter, i18n.language, langKey]);

  const copy = {
    navModels: isTr ? 'Modeller' : isDe ? 'Modelle' : 'Models',
    navBrands: isTr ? 'Markalar' : isDe ? 'Marken' : 'Brands',
    navLogin: isTr ? 'Giriş Yap' : isDe ? 'Anmelden' : 'Sign In',
    badge: isTr ? 'ÇÖZÜM ORTAKLARI & MÜŞTERİLERİMİZ' : isDe ? 'PARTNER & MARKENVERZEICHNIS' : 'PARTNERS & BRAND DIRECTORY',
    title1: isTr ? 'Platformdaki ' : isDe ? 'Marken & Partner ' : 'Featured ',
    title2: isTr ? 'Markalar & İş Ortakları' : isDe ? 'im Showcase' : 'Brands & Partners',
    subtitle: isTr
      ? '3D ve WebAR ürün görselleştirme altyapımızı kullanan şirketleri alfabetik sırayla keşfedin ve modellerini inceleyin.'
      : isDe
      ? 'Entdecken Sie Unternehmen, die unsere 3D- und WebAR-Plattform nutzen, in alphabetischer Reihenfolge.'
      : 'Explore companies using our 3D and WebAR platform in alphabetical order and inspect their models.',
    searchPlaceholder: isTr
      ? 'Marka adı, sektör, şehir veya açıklama ara...'
      : isDe
      ? 'Markenname, Branche, Standort oder Beschreibung suchen...'
      : 'Search brand name, sector, location, or description...',
    all: isTr ? 'Tümü' : isDe ? 'Alle' : 'All',
    modelsCount: (n: number) => (isTr ? `${n} 3D Model` : isDe ? `${n} 3D-Modelle` : `${n} 3D Models`),
    viewModels: isTr ? 'Modelleri İncele' : isDe ? 'Modelle ansehen' : 'View Models',
    verifiedPartner: isTr ? 'Doğrulanmış Partner' : isDe ? 'Verifizierter Partner' : 'Verified Partner',
    aboutBrand: isTr ? 'Firma Hakkında' : isDe ? 'Über das Unternehmen' : 'About the Company',
    visitWebsite: isTr ? 'Web Sitesini Ziyaret Et' : isDe ? 'Webseite besuchen' : 'Visit Website',
    brandModels: isTr ? 'Vitrin 3D Modelleri' : isDe ? 'Showcase 3D-Modelle' : 'Showcase 3D Models',
    noBrandModels: isTr
      ? 'Bu firma henüz showcase vitrinine model eklememiş.'
      : isDe
      ? 'Dieses Unternehmen hat noch keine Modelle im Showcase.'
      : 'This company has not published models to the showcase yet.',
    viewAllModels: isTr ? 'Tümünü Modeller Sayfasında Aç' : isDe ? 'Alle im Modellkatalog öffnen' : 'Open all in Models',
    inspect3d: isTr ? '3D İncele →' : isDe ? '3D ansehen →' : 'Inspect 3D →',
    empty: isTr ? 'Aramanızla eşleşen marka bulunamadı.' : isDe ? 'Keine passenden Marken gefunden.' : 'No matching brands found.',
    noDescFallback: isTr
      ? 'Bu marka 3D StoreLink ile ürünlerini interaktif 3D ve WebAR olarak sunuyor.'
      : isDe
      ? 'Diese Marke präsentiert ihre Produkte interaktiv in 3D und WebAR mit 3D StoreLink.'
      : 'This brand showcases its products interactively in 3D and WebAR powered by 3D StoreLink.',
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      {/* ── Navbar ── */}
      <nav className="fixed top-0 left-0 right-0 z-40 bg-black/60 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
          <Link to={homePath} className="hover:opacity-90 transition shrink-0 flex items-center">
            <img src="/brand-dark-theme.webp" alt="3D Store" className="h-10 sm:h-14 lg:h-16 w-auto" />
          </Link>
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <Link to={modelsPath} className="text-gray-400 hover:text-white text-xs sm:text-sm font-medium transition whitespace-nowrap">
              {copy.navModels}
            </Link>
            <Link to={brandsPath} className="text-white text-xs sm:text-sm font-semibold transition whitespace-nowrap">
              {copy.navBrands}
            </Link>
            <Link to={blogPath} className="text-gray-400 hover:text-white text-sm font-medium transition hidden sm:block">
              Blog
            </Link>
            <LanguageDropdown />
            <a
              href="https://dash.3dstorelink.com/login"
              className="hidden sm:inline-flex items-center justify-center bg-white text-black px-4 py-2 rounded-xl text-sm font-semibold hover:bg-gray-100 transition"
            >
              {copy.navLogin}
            </a>
            <a
              href="https://dash.3dstorelink.com/login"
              className="sm:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white text-black hover:bg-gray-100 transition"
              aria-label={copy.navLogin}
            >
              <User className="w-4 h-4" />
            </a>
          </div>
        </div>
      </nav>

      {/* ── Header & Searchbox ── */}
      <section className="pt-32 pb-8 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-zinc-400 font-bold mb-3">
            <Building2 className="w-4 h-4" />
            {copy.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight mb-4">
            {copy.title1}
            <span className="text-gray-500">{copy.title2}</span>
          </h1>
          <p className="text-gray-400 text-sm sm:text-base">{copy.subtitle}</p>
        </div>

        <div className="max-w-2xl mx-auto relative">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            className="w-full pl-12 pr-10 py-4 rounded-2xl bg-white/[0.04] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition text-sm sm:text-base"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white p-1"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* ── Sector & Alphabetical Filters ── */}
      {brands.length > 0 && (
        <section className="pb-8 px-6 max-w-7xl mx-auto space-y-4">
          {availableSectors.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                onClick={() => setSelectedSector(null)}
                className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition ${
                  selectedSector === null
                    ? 'bg-white text-black border-white'
                    : 'bg-white/[0.03] border-white/10 text-gray-300 hover:border-white/25 hover:text-white'
                }`}
              >
                {copy.all} ({brands.length})
              </button>
              {availableSectors.map((sec) => {
                const isSelected = selectedSector === sec;
                return (
                  <button
                    key={sec}
                    onClick={() => setSelectedSector(isSelected ? null : sec)}
                    className={`px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-white text-black border-white'
                        : 'bg-white/[0.03] border-white/10 text-gray-300 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {SECTOR_LABELS[sec][langKey]}
                  </button>
                );
              })}
            </div>
          )}

          {availableLetters.length > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                onClick={() => setSelectedLetter(null)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition ${
                  selectedLetter === null
                    ? 'bg-white/20 text-white'
                    : 'text-gray-500 hover:text-white hover:bg-white/5'
                }`}
              >
                A-Z
              </button>
              {availableLetters.map((letter) => (
                <button
                  key={letter}
                  onClick={() => setSelectedLetter(selectedLetter === letter ? null : letter)}
                  className={`w-7 h-7 rounded-lg text-xs font-mono font-bold transition ${
                    selectedLetter === letter
                      ? 'bg-white text-black'
                      : 'text-gray-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ── Brands Grid (Alphabetical) ── */}
      <section className="pb-24 px-6 max-w-7xl mx-auto">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-60 rounded-2xl bg-white/[0.03] animate-pulse border border-white/5" />
            ))}
          </div>
        ) : filteredBrands.length === 0 ? (
          <div className="text-center py-20 border border-white/10 rounded-2xl bg-white/[0.02] text-gray-400">
            {copy.empty}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBrands.map((brand) => {
              const sectorLabel = brand.sector && SECTOR_LABELS[brand.sector] ? SECTOR_LABELS[brand.sector][langKey] : '';
              const tagline = getLocalizedText(brand.tagline, i18n.language);
              const description = getLocalizedText(brand.description, i18n.language);

              return (
                <div
                  key={brand.id}
                  onClick={() => setSelectedBrand(brand)}
                  className="group cursor-pointer rounded-2xl border border-white/10 bg-[#0d0d10] hover:border-white/30 hover:bg-[#121216] transition-all duration-300 p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        {brand.logo ? (
                          <img
                            src={getAssetUrl(brand.logo)}
                            alt={brand.name}
                            className="w-14 h-14 rounded-xl object-contain bg-white/95 p-1.5 shrink-0"
                            loading="lazy"
                          />
                        ) : (
                          <span className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center text-base font-bold text-white shrink-0">
                            {brand.name.slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h2 className="font-bold text-white text-base sm:text-lg truncate group-hover:text-blue-400 transition">
                              {brand.name}
                            </h2>
                            {brand.isVerified && (
                              <BadgeCheck className="w-4 h-4 text-blue-400 shrink-0" />
                            )}
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-400 mt-1">
                            {sectorLabel && <span className="text-zinc-300">{sectorLabel}</span>}
                            {sectorLabel && brand.location && <span>•</span>}
                            {brand.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {brand.location}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono text-gray-300">
                        {copy.modelsCount(brand.modelCount)}
                      </span>
                    </div>

                    {tagline && (
                      <p className="text-xs font-semibold text-blue-300 line-clamp-1">{tagline}</p>
                    )}

                    <p className="text-sm text-gray-400 leading-relaxed line-clamp-3">
                      {description || copy.noDescFallback}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/5 flex items-center justify-between gap-3">
                    {brand.website ? (
                      <a
                        href={brand.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition truncate max-w-[55%]"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{brand.website.replace(/^https?:\/\/(www\.)?/, '')}</span>
                      </a>
                    ) : (
                      <span />
                    )}
                    <Link
                      to={`${modelsPath}?brand=${encodeURIComponent(brand.id)}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition shrink-0"
                    >
                      <span>{copy.viewModels}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {selectedBrand && (
        <BrandDetailModal
          brand={selectedBrand}
          models={allModels.filter((m) => m.authorId === selectedBrand.id)}
          modelsPath={modelsPath}
          sectorLabel={
            selectedBrand.sector && SECTOR_LABELS[selectedBrand.sector]
              ? SECTOR_LABELS[selectedBrand.sector][langKey]
              : ''
          }
          tagline={getLocalizedText(selectedBrand.tagline, i18n.language)}
          description={getLocalizedText(selectedBrand.description, i18n.language)}
          copy={{
            verifiedPartner: copy.verifiedPartner,
            aboutBrand: copy.aboutBrand,
            visitWebsite: copy.visitWebsite,
            brandModels: copy.brandModels,
            noBrandModels: copy.noBrandModels,
            viewAllModels: copy.viewAllModels,
            inspect3d: copy.inspect3d,
          }}
          onClose={() => setSelectedBrand(null)}
        />
      )}
    </div>
  );
}
