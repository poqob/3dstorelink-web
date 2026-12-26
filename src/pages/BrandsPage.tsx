import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import LanguageDropdown from '../components/LanguageDropdown';
import { Search, User, BadgeCheck, ExternalLink, MapPin, X, ArrowRight } from 'lucide-react';
import {
  BrandDirectoryItem,
  SECTOR_LABELS,
  getAssetUrl,
  getLocalizedText,
} from '../utils/brands';

export default function BrandsPage() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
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

  const { data: brandsData, isLoading } = useQuery({
    queryKey: ['public-brands'],
    queryFn: () => api.get('/v1/models/community/brands').then((r) => r.data),
  });

  const brands: BrandDirectoryItem[] = useMemo(() => {
    const raw: BrandDirectoryItem[] = brandsData?.data || [];
    return [...raw].sort((a, b) => a.name.localeCompare(b.name, langKey, { sensitivity: 'base' }));
  }, [brandsData, langKey]);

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
    navPartners: isTr ? 'Çözüm Ortaklarımız' : isDe ? 'Partner' : 'Partners',
    navLogin: isTr ? 'Giriş Yap' : isDe ? 'Anmelden' : 'Sign In',
    title1: '3DStorelink ',
    title2: isTr ? 'İş Ortakları' : isDe ? 'Partner' : 'Partners',
    subtitle: isTr
      ? '3D ve WebAR ürün görselleştirme altyapımızı kullanan şirketleri alfabetik sırayla keşfedin ve modellerini inceleyin.'
      : isDe
      ? 'Entdecken Sie Unternehmen, die unsere 3D- und WebAR-Plattform nutzen, in alphabetischer Reihenfolge.'
      : 'Explore companies using our 3D and WebAR platform in alphabetical order and inspect their models.',
    searchPlaceholder: isTr
      ? 'Firma adı, sektör, şehir veya açıklama ara...'
      : isDe
      ? 'Firmenname, Branche, Standort oder Beschreibung suchen...'
      : 'Search company name, sector, location, or description...',
    all: isTr ? 'Tümü' : isDe ? 'Alle' : 'All',
    modelsCount: (n: number) => (isTr ? `${n} 3D Model` : isDe ? `${n} 3D-Modelle` : `${n} 3D Models`),
    viewCompany: isTr ? 'Modelleri İncele' : isDe ? 'Modelle ansehen' : 'View Models',
    empty: isTr ? 'Aramanızla eşleşen çözüm ortağı bulunamadı.' : isDe ? 'Keine passenden Partner gefunden.' : 'No matching partners found.',
    noDescFallback: isTr
      ? 'Bu firma 3D StoreLink ile ürünlerini interaktif 3D ve WebAR olarak sunuyor.'
      : isDe
      ? 'Dieses Unternehmen präsentiert seine Produkte interaktiv in 3D und WebAR mit 3D StoreLink.'
      : 'This company showcases its products interactively in 3D and WebAR powered by 3D StoreLink.',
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
              {copy.navPartners}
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
              const brandDetailUrl = `${brandsPath}${encodeURIComponent(brand.slug || brand.id)}`;

              return (
                <div
                  key={brand.id}
                  onClick={() => navigate(brandDetailUrl)}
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
                            <Link
                              to={brandDetailUrl}
                              onClick={(e) => e.stopPropagation()}
                              className="font-bold text-white text-base sm:text-lg truncate group-hover:text-blue-400 transition"
                            >
                              {brand.name}
                            </Link>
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
                      brand.hasBacklink ? (
                        <a
                          href={brand.website}
                          target="_blank"
                          rel="noopener"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition truncate max-w-[55%]"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{brand.website.replace(/^https?:\/\/(www\.)?/, '')}</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(brand.website!, '_blank', 'noopener,noreferrer');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition truncate max-w-[55%] text-left cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{brand.website.replace(/^https?:\/\/(www\.)?/, '')}</span>
                        </button>
                      )
                    ) : (
                      <span />
                    )}
                    <Link
                      to={brandDetailUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-white/10 group-hover:bg-white/20 px-3 py-1.5 rounded-lg transition shrink-0"
                    >
                      <span>{copy.viewCompany}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
